#!/usr/bin/env python3
"""UploadCallLong 補測二：有人上傳時，開網頁要多等多久？路由器真的在用的 fq_codel 有沒有用？

用法：sudo python3 docs/evidence/UploadCallLong/run_web.py [--quick]
需要 Linux、root、iproute2（含 tc）、ethtool、/dev/net/tun。只動自己建立的 network namespace。
全部約 9 分鐘。--quick 每種 1 輪、時間縮短，結果寫到 web/quick/，不能當證據。

比 run_experiment.py 多一台路由器：
  電腦 --veth-- 路由器 --TUN-- 本程式扮演往外的路（10 Mbps，單程 20 ms，隊伍最多 500 個）-- 網站
視訊、上傳、那條路的做法沿用 run_experiment.py。回程只延遲 20 ms，不限速、不丟。

網頁：每次新開一條 TCP 連線，送 400 位元組的請求，網站回 PAGE 位元組，量從開始連線到收完的時間。
上傳穩定後才開始，一次接一次，每次至少隔 1.5 秒。沒有加密交握，也只有一個檔案，真實網頁來回更多趟。

設定（每種 3 輪，輪流跑，全部輸出，不挑結果）：
  quiet   : 沒有人上傳
  long500 : 有人上傳，一條隊伍，最多排 500 個
  split500: 同上，但視訊、上傳、網頁各排一條，路口輪流放行
  sqm     : 同 long500 的路，但路由器用 Linux 核心的 htb 把出口限在 SHAPE，再用核心的 fq_codel 排隊。
            fq_codel 用預設值，沒有告訴它誰是視訊、誰是上傳

事先決定的指標：網頁載入時間的中位數，以及上傳穩定後視訊單程的中位數。
"""
import collections, json, os, platform, socket, statistics, struct, subprocess, sys, threading, time

import run_experiment as base

QUICK = base.QUICK
OUT = os.path.join(base.OUT, "web")
base.UPLOAD_AT, base.UPLOAD_END, base.TOTAL = (1.0, 10.0, 11.0) if QUICK else (3.0, 28.0, 30.0)
base.SETTLED = base.UPLOAD_AT + (3.0 if QUICK else 7.0)
PAGE, WEB_PORT, HOME, SHAPE = 60_000, 4002, "10.98.1.2", "9mbit"
SETUPS = {"quiet": (False, False, False), "long500": (True, False, False), "split500": (True, True, False), "sqm": (True, False, True)}  # 上傳、分開排、sqm
ROUNDS = 1 if QUICK else 3
WEB = "web"
RT = "ypu_rt"


class Queue(base.Queue):
    """多一條給網頁的隊伍。"""

    def __init__(self, rate, limit, split):
        super().__init__(rate, limit, split)
        self.lines[WEB] = collections.deque()

    def _start(self, now):
        waiting = [k for k, q in self.lines.items() if q]
        if self.split and len(waiting) > 1:
            order = list(self.lines)
            i = order.index(self.last)
            kind = next(k for k in order[i + 1:] + order[:i + 1] if k in waiting)
            _, pkt = self.lines[kind].popleft()
            self.last = kind
            self.busy = (now + len(pkt) * 8 / self.rate, kind, pkt)
        else:
            super()._start(now)

    def push(self, now, kind, pkt):
        if kind == base.UPLOAD:  # base 只分 TCP 和 UDP，這裡再看目的埠
            head = (pkt[0] & 15) * 4
            if struct.unpack_from("!H", pkt, head + 2)[0] == WEB_PORT:
                kind = WEB
        super().push(now, kind, pkt)


def serve(listener):
    while True:
        try:
            c, _ = listener.accept()
        except OSError:
            return
        with c:
            c.settimeout(20)
            try:
                need = 400
                while need > 0 and (data := c.recv(need)):
                    need -= len(data)
                c.sendall(bytes(PAGE))
                c.shutdown(socket.SHUT_WR)
                c.recv(1)
            except OSError:
                pass


def fetch(t0, pages):
    at = base.SETTLED
    while at < base.UPLOAD_END - 0.5:
        time.sleep(max(0, t0 + at - time.monotonic()))
        s = base.in_ns(base.NS["tx"][0], socket.socket, socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(20)
        a = time.monotonic()
        s.connect((base.DST, WEB_PORT))
        b = time.monotonic()
        s.sendall(bytes(400))
        got, first = 0, None
        while got < PAGE:
            data = s.recv(1 << 16)
            if not data:
                break
            first = first or time.monotonic()
            got += len(data)
        z = time.monotonic()
        s.close()
        if got == PAGE and z - t0 < base.UPLOAD_END:  # 上傳停了才載完的不算
            pages.append((a - t0, (b - a) * 1000, (first - a) * 1000, (z - a) * 1000))
        at = max(at + 1.5, z - t0 + 0.2)


def shaper(on):
    subprocess.run(["tc", "-n", RT, "qdisc", "del", "dev", "tun0", "root"], capture_output=True)
    if on:
        base.sh(f"tc -n {RT} qdisc add dev tun0 root handle 1: htb default 1")
        base.sh(f"tc -n {RT} class add dev tun0 parent 1: classid 1:1 htb rate {SHAPE} ceil {SHAPE}")
        base.sh(f"tc -n {RT} qdisc add dev tun0 parent 1:1 fq_codel")


def round_(road, listener, vtx, vrx, name):
    upload, split, sqm = SETUPS[name]
    shaper(sqm)
    road.queue = queue = Queue(base.RATE, 500, split)
    sent, came, got, pages, errors = [], {}, [], [], []
    t0 = time.monotonic() + 0.2

    def send():
        for i in range(int(base.TOTAL / base.GAP)):
            time.sleep(max(0, t0 + i * base.GAP - time.monotonic()))
            sent.append(time.monotonic() - t0)
            vtx.sendto(struct.pack("!I", i) + bytes(base.SIZE - 28 - 4), (base.DST, base.UDP_PORT))

    def receive():
        end = t0 + base.TOTAL + 2
        vrx.settimeout(0.2)
        while time.monotonic() < end:
            try:
                data = vrx.recv(2048)
            except socket.timeout:
                continue
            came[struct.unpack_from("!I", data)[0]] = time.monotonic() - t0

    def guard(fn, *a):
        def run():
            try:
                fn(*a)
            except BaseException as e:
                errors.append(e)
        return threading.Thread(target=run)

    threads = [guard(receive), guard(send), guard(fetch, t0, pages)]
    if upload:
        threads.append(guard(base.upload, listener, t0, base.RATE, None, got))
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    if errors or road.error:
        raise errors[0] if errors else road.error
    detail = subprocess.run(["tc", "-n", RT, "-s", "qdisc", "show", "dev", "tun0"], capture_output=True, text=True).stdout
    video = [(i, at, (came[i] - at) * 1000 if i in came else None) for i, at in enumerate(sent)]
    bins = [[0, 0, 0, 0, 0] for _ in range(int(base.TOTAL * 10) + 20)]
    for at, n in got:
        bins[min(len(bins) - 1, int(at * 10))][0] += n
    for at, what, kind, _, length in queue.log:
        b = bins[max(0, min(len(bins) - 1, int((at - t0) * 10)))]
        b[1] = max(b[1], length)
        if what == "drop":
            b[{base.VIDEO: 2, base.UPLOAD: 3, WEB: 4}[kind]] += 1
    return video, bins, pages, detail


def digest(video, bins, pages):
    mid = lambda k: round(statistics.median(p[k] for p in pages), 1) if pages else None
    busy = bins[int(base.SETTLED * 10):int(base.UPLOAD_END * 10)]
    return {
        "pages": len(pages), "connect_ms": mid(1), "first_byte_ms": mid(2), "page_ms": mid(3),
        "page_max_ms": round(max(p[3] for p in pages), 1) if pages else None,
        "video_settled": base.stats([r for r in video if base.SETTLED <= r[1] < base.UPLOAD_END]),
        "upload_mbps_settled": round(sum(b[0] for b in busy) * 8 / (len(busy) * 0.1) / 1e6, 2),
        "road_queue_max": max(b[1] for b in busy),
    }


def main():
    out = os.path.join(OUT, "quick") if QUICK else OUT
    os.makedirs(out, exist_ok=True)
    tx, rx = base.NS["tx"][0], base.NS["rx"][0]
    stop, relay, result = threading.Event(), None, {n: [] for n in SETUPS}
    sqm_state = None
    try:
        for ns in (tx, RT, rx):
            base.sh(f"ip netns add {ns}")
            base.sh(f"ip -n {ns} link set lo up")
        base.sh(f"ip -n {tx} link add lan0 type veth peer name lan1 netns {RT}")
        for ns, dev, addr in ((tx, "lan0", HOME), (RT, "lan1", "10.98.1.1")):
            base.sh(f"ip -n {ns} addr add {addr}/24 dev {dev}")
            base.sh(f"ip netns exec {ns} ethtool -K {dev} tso off gso off gro off")
            base.sh(f"ip -n {ns} link set {dev} up")
        fds = {}
        for ns, me, peer in ((RT, base.SRC, base.DST), (rx, base.DST, base.SRC)):
            fds[ns] = base.in_ns(ns, base.tun)
            base.sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            base.sh(f"ip -n {ns} link set tun0 mtu 1500 txqueuelen 1000 up")
        base.sh(f"ip -n {tx} route add default via 10.98.1.1")
        base.sh(f"ip -n {rx} route add 10.98.1.0/24 dev tun0")
        base.sh(f"ip netns exec {RT} sysctl -w net.ipv4.ip_forward=1")
        for ns in (tx, rx):
            base.sh(f"ip netns exec {ns} sysctl -w net.ipv4.tcp_ecn=0")
            base.sh(f"ip netns exec {ns} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        road = base.Road(fds[RT], fds[rx])
        relay = threading.Thread(target=road.run, args=(stop,), daemon=True)
        relay.start()
        listener = base.in_ns(rx, base.bound, socket.SOCK_STREAM, (base.DST, base.TCP_PORT))
        listener.listen()
        listener.settimeout(10)
        web = base.in_ns(rx, base.bound, socket.SOCK_STREAM, (base.DST, WEB_PORT))
        web.listen()
        threading.Thread(target=serve, args=(web,), daemon=True).start()
        vrx = base.in_ns(rx, base.bound, socket.SOCK_DGRAM, (base.DST, base.UDP_PORT))
        vtx = base.in_ns(tx, base.bound, socket.SOCK_DGRAM, (HOME, base.UDP_PORT))
        for i in range(1, ROUNDS + 1):
            for name in SETUPS:
                video, bins, pages, detail = round_(road, listener, vtx, vrx, name)
                if name == "sqm":
                    sqm_state = detail
                base.save(out, f"video_{name}_{i}.csv", ["n", "sent_s", "one_way_ms"],
                          [(n, f"{at:.4f}", "" if v is None else f"{v:.2f}") for n, at, v in video])
                base.save(out, f"road_{name}_{i}.csv", ["t", "upload_bytes", "queue_max", "video_drops", "upload_drops", "web_drops"],
                          [(f"{k / 10:.1f}", *b) for k, b in enumerate(bins)])
                base.save(out, f"pages_{name}_{i}.csv", ["start_s", "connect_ms", "first_byte_ms", "page_ms"],
                          [tuple(f"{x:.3f}" for x in p) for p in pages])
                result[name].append(digest(video, bins, pages))
                print(i, name, json.dumps(result[name][-1]), flush=True)
                time.sleep(1)
    finally:
        stop.set()
        if relay:
            relay.join(1)
        for ns in (tx, RT, rx):
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {
        "quick": QUICK, "rate_bps": base.RATE, "queue_limit": 500, "one_way_delay_ms": base.DELAY * 1000, "page_bytes": PAGE, "shape": SHAPE,
        "upload_at_s": base.UPLOAD_AT, "upload_end_s": base.UPLOAD_END, "settled_s": base.SETTLED, "total_s": base.TOTAL,
        "rounds": result, "sqm_qdisc": sqm_state,
        "versions": {"kernel": platform.release(), "python": platform.python_version(), "tc": subprocess.run(["tc", "-V"], capture_output=True, text=True).stdout.strip()},
    }
    with open(os.path.join(out, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")


if __name__ == "__main__":
    main()
