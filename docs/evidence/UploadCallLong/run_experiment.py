#!/usr/bin/env python3
"""UploadCallLong 實測：同一條上傳的路，有人上傳大檔案時，旁邊的視訊要多等多久。

用法：sudo python3 docs/evidence/UploadCallLong/run_experiment.py [--quick]
需要 Linux（核心要有 cubic）、root、iproute2、/dev/net/tun。只動自己建立的 network namespace。
全部約 8 分鐘。--quick 每種只跑 1 輪、時間縮短，只用來確認腳本能跑，結果寫到 quick/，不能當證據。

做法：兩個 namespace 各有一張 TUN 網卡，本程式在中間轉送 IP 封包，扮演家裡往外的那條路。
  - 去程：在路口排隊，依頻寬一個一個放行，再延遲 20 ms。隊伍滿了就丟。
  - 回程：只延遲 20 ms，不限速、不丟。
  - 視訊：UDP，每 10 ms 送一個 1000 位元組的 IP 封包（0.8 Mbps），從頭送到尾。
    這是固定速率的模擬，不是真的視訊軟體，不會自己降畫質。
  - 上傳：Linux 核心真正的 TCP（CUBIC），UPLOAD_AT 秒開始，UPLOAD_END 秒停止。
兩端在同一台機器、同一個時鐘，所以可以直接量單程時間。

設定（每種 ROUNDS 輪，全部輸出，不挑結果，影片採用第 1 輪）：
  main    : 10 Mbps，一條隊伍，最多排 100 個封包
  short   : 同上，最多排 20 個
  long    : 同上，最多排 500 個
  split   : 同 main，但視訊和上傳各排一條，路口輪流放行。滿了就丟比較長那條的最後一個。
            這是示範原理的簡化版，不是真正的 fq_codel 或 CAKE。
  limited : 同 main，但上傳端自己限速在頻寬的 85%（SO_MAX_PACING_RATE），
            加上視訊的 8% 之後，路還留一點空間
  faster  : 同 main，但頻寬加倍成 20 Mbps，看升級頻寬有沒有用

事先決定的指標：來不及的視訊封包，是單程超過 LATE 秒或沒有送到的。

輸出：
  video_<設定>_<輪>.csv   每個視訊封包：編號、寄出時間、單程毫秒（空白是沒送到）
  road_<設定>_<輪>.csv    每 0.1 秒：上傳送達的位元組、隊伍最長、兩種封包各丟幾個
  result.json             條件、摘要、軟體版本
"""
import collections, csv, ctypes, fcntl, json, os, platform, select, socket, statistics
import struct, subprocess, sys, threading, time

QUICK = "--quick" in sys.argv
OUT = os.path.dirname(os.path.abspath(__file__))
DELAY = 0.020
RATE = 10_000_000
UPLOAD_AT, UPLOAD_END, TOTAL = (1.0, 4.0, 5.0) if QUICK else (3.0, 18.0, 22.0)
SETTLED = UPLOAD_AT + (1.0 if QUICK else 5.0)  # 上傳穩定後才開始算的時間
ROUNDS = 1 if QUICK else 3
GAP, SIZE = 0.010, 1000
LATE = 0.150
SETUPS = {  # 名稱: (頻寬, 隊伍上限, 分開排, 上傳限速的比例)
    "main": (RATE, 100, False, None),
    "short": (RATE, 20, False, None),
    "long": (RATE, 500, False, None),
    "split": (RATE, 100, True, None),
    "limited": (RATE, 100, False, 0.85),
    "faster": (2 * RATE, 100, False, None),
}
SRC, DST, TCP_PORT, UDP_PORT = "10.98.0.1", "10.98.0.2", 4000, 4001
NS = {"tx": ("ypu_tx", SRC, DST), "rx": ("ypu_rx", DST, SRC)}
TCP_CONGESTION, SO_MAX_PACING_RATE = 13, 47
VIDEO, UPLOAD = "video", "upload"


class Queue:
    """路口。時間由外面傳進來，所以不需要網路也能單獨檢查。"""

    def __init__(self, rate, limit, split):
        self.rate, self.limit, self.split = rate, limit, split
        self.lines = {VIDEO: collections.deque(), UPLOAD: collections.deque()}
        self.busy = None  # (放行完成時間, 種類, 封包)
        self.last = UPLOAD
        self.count = 0  # 到達順序。同一批讀進來的封包時間相同，不能用時間排
        self.log = []  # (時間, "out" / "drop", 種類, 位元組, 隊伍長度)

    def __len__(self):
        return sum(len(q) for q in self.lines.values())

    def _start(self, now):
        waiting = [k for k, q in self.lines.items() if q]
        if not waiting:
            self.busy = None
            return
        if len(waiting) == 1:
            kind = waiting[0]
        elif self.split:
            kind = VIDEO if self.last == UPLOAD else UPLOAD
        else:  # 一條隊伍：先到先走
            kind = min(waiting, key=lambda k: self.lines[k][0][0])
        _, pkt = self.lines[kind].popleft()
        self.last = kind
        self.busy = (now + len(pkt) * 8 / self.rate, kind, pkt)

    def advance(self, now):
        """放行所有已經到時間的封包，回傳 [(放行完成時間, 種類, 封包)]。"""
        done = []
        while self.busy and self.busy[0] <= now:
            done.append(self.busy)
            at, kind, pkt = self.busy
            self._start(at)
            self.log.append((at, "out", kind, len(pkt), len(self)))
        return done

    def push(self, now, kind, pkt):
        if len(self) >= self.limit:
            victim = max(self.lines, key=lambda k: len(self.lines[k])) if self.split else kind
            if victim == kind:
                self.log.append((now, "drop", kind, len(pkt), len(self)))
                return
            _, gone = self.lines[victim].pop()
            self.log.append((now, "drop", victim, len(gone), len(self)))
        self.count += 1
        self.lines[kind].append((self.count, pkt))
        if self.busy is None:
            self._start(now)


class Road:
    def __init__(self, tx, rx):
        self.tx, self.rx, self.error = tx, rx, None
        self.queue = Queue(RATE, 100, False)

    def run(self, stop):
        try:
            self.loop(stop)
        except BaseException as e:
            self.error = e

    @staticmethod
    def drain(fd):
        while True:
            try:
                yield os.read(fd, 2048)
            except BlockingIOError:
                return

    def loop(self, stop):
        flying, back = collections.deque(), collections.deque()  # (送達時間, 封包)
        while not stop.is_set():
            q = self.queue
            due = [x[0] for x in (q.busy, flying and flying[0], back and back[0]) if x]
            wait = min(0.05, max(0, min(due) - time.monotonic())) if due else 0.05
            ready, _, _ = select.select([self.tx, self.rx], [], [], wait)
            now = time.monotonic()
            # 先處理已經到時間的放行，再收新的，隊伍長度才正確
            flying.extend((at + DELAY, pkt) for at, _, pkt in q.advance(now))
            if self.tx in ready:
                for pkt in self.drain(self.tx):
                    if pkt[0] >> 4 == 4 and pkt[9] in (6, 17):
                        q.push(now, VIDEO if pkt[9] == 17 else UPLOAD, pkt)
            if self.rx in ready:
                back.extend((now + DELAY, pkt) for pkt in self.drain(self.rx))
            now = time.monotonic()
            for line, fd in ((flying, self.rx), (back, self.tx)):
                while line and line[0][0] <= now:
                    os.write(fd, line.popleft()[1])


libc = ctypes.CDLL(None, use_errno=True)


def sh(cmd):
    return subprocess.run(cmd.split(), check=True, capture_output=True, text=True).stdout


def in_ns(ns, fn, *a):
    """在另一條執行緒裡進入 namespace 再執行 fn，不影響主程式。"""
    box = {}

    def run():
        try:
            fd = os.open(f"/run/netns/{ns}", os.O_RDONLY)
            if libc.setns(fd, 0x40000000):
                raise OSError(ctypes.get_errno(), "setns")
            os.close(fd)
            box["v"] = fn(*a)
        except BaseException as e:
            box["e"] = e

    t = threading.Thread(target=run)
    t.start()
    t.join()
    if "e" in box:
        raise box["e"]
    return box["v"]


def tun():
    fd = os.open("/dev/net/tun", os.O_RDWR | os.O_NONBLOCK)
    fcntl.ioctl(fd, 0x400454CA, struct.pack("16sH22x", b"tun0", 0x0001 | 0x1000))
    return fd


def bound(kind, addr):
    s = socket.socket(socket.AF_INET, kind)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(addr)
    return s


def upload(listener, t0, rate, share, got):
    """UPLOAD_AT 到 UPLOAD_END 之間盡量寄。got 收集 (時間, 位元組)。"""
    s = in_ns(NS["tx"][0], socket.socket, socket.AF_INET, socket.SOCK_STREAM)
    s.setsockopt(socket.IPPROTO_TCP, TCP_CONGESTION, b"cubic")
    if share:
        s.setsockopt(socket.SOL_SOCKET, SO_MAX_PACING_RATE, int(rate * share / 8))
    s.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0))  # 停止時不再送剩下的
    time.sleep(max(0, t0 + UPLOAD_AT - time.monotonic()))
    s.connect((DST, TCP_PORT))
    c, _ = listener.accept()

    def read():
        try:
            while data := c.recv(1 << 16):
                got.append((time.monotonic() - t0, len(data)))
        except ConnectionResetError:
            pass
        c.close()

    reader = threading.Thread(target=read, daemon=True)
    reader.start()
    s.settimeout(0.1)
    block = bytes(1 << 14)
    while time.monotonic() < t0 + UPLOAD_END:
        try:
            s.send(block)
        except socket.timeout:
            pass
    s.close()
    reader.join(5)


def round_(road, listener, vtx, vrx, name):
    rate, limit, split, share = SETUPS[name]
    road.queue = queue = Queue(rate, limit, split)
    sent, came, got, errors = [], {}, [], []
    t0 = time.monotonic() + 0.2

    def send():
        for i in range(int(TOTAL / GAP)):
            at = t0 + i * GAP
            time.sleep(max(0, at - time.monotonic()))
            sent.append(time.monotonic() - t0)
            vtx.sendto(struct.pack("!I", i) + bytes(SIZE - 28 - 4), (DST, UDP_PORT))

    def receive():
        end = t0 + TOTAL + 2
        vrx.settimeout(0.2)
        while time.monotonic() < end:
            try:
                data = vrx.recv(2048)
            except socket.timeout:
                continue
            came[struct.unpack_from("!I", data)[0]] = time.monotonic() - t0

    def up():
        try:
            upload(listener, t0, rate, share, got)
        except BaseException as e:
            errors.append(e)

    threads = [threading.Thread(target=f) for f in (receive, send, up)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    if errors or road.error:
        raise errors[0] if errors else road.error
    video = [(i, at, (came[i] - at) * 1000 if i in came else None) for i, at in enumerate(sent)]
    bins = [[0, 0, 0, 0] for _ in range(int(TOTAL * 10) + 20)]
    for at, n in got:
        bins[min(len(bins) - 1, int(at * 10))][0] += n
    for at, what, kind, _, length in queue.log:
        b = bins[max(0, min(len(bins) - 1, int((at - t0) * 10)))]
        b[1] = max(b[1], length)
        if what == "drop":
            b[2 if kind == VIDEO else 3] += 1
    return video, bins


def stats(rows):
    ms = sorted(v for _, _, v in rows if v is not None)
    late = sum(v is None or v > LATE * 1000 for _, _, v in rows)
    pick = lambda p: round(ms[min(len(ms) - 1, int(p * len(ms)))], 1) if ms else None
    return {"sent": len(rows), "lost": len(rows) - len(ms), "late_or_lost": late,
            "median_ms": round(statistics.median(ms), 1) if ms else None,
            "p95_ms": pick(0.95), "max_ms": round(ms[-1], 1) if ms else None}


def digest(video, bins):
    part = lambda a, b: stats([r for r in video if a <= r[1] < b])
    busy = bins[int(SETTLED * 10):int(UPLOAD_END * 10)]
    return {
        "video_before": part(0, UPLOAD_AT),
        "video_during_all": part(UPLOAD_AT, UPLOAD_END),
        "video_during_settled": part(SETTLED, UPLOAD_END),
        "upload_mbps_settled": round(sum(b[0] for b in busy) * 8 / (len(busy) * 0.1) / 1e6, 2),
        "upload_drops": sum(b[3] for b in bins),
    }


def save(out, name, head, rows):
    with open(os.path.join(out, name), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(head)
        w.writerows(rows)


def main():
    out = os.path.join(OUT, "quick") if QUICK else OUT
    os.makedirs(out, exist_ok=True)
    fds, stop, relay, result = {}, threading.Event(), None, {n: [] for n in SETUPS}
    try:
        for k, (ns, me, peer) in NS.items():
            sh(f"ip netns add {ns}")
            fds[k] = in_ns(ns, tun)
            sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            sh(f"ip -n {ns} link set tun0 mtu 1500 txqueuelen 1000 up")
            sh(f"ip netns exec {ns} sysctl -w net.ipv4.tcp_ecn=0")
        # 每輪都重新摸索，不沿用上一輪記住的值
        sh(f"ip netns exec {NS['tx'][0]} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        road = Road(fds["tx"], fds["rx"])
        relay = threading.Thread(target=road.run, args=(stop,), daemon=True)
        relay.start()
        rx, tx = NS["rx"][0], NS["tx"][0]
        listener = in_ns(rx, bound, socket.SOCK_STREAM, (DST, TCP_PORT))
        listener.listen()
        listener.settimeout(10)
        vrx = in_ns(rx, bound, socket.SOCK_DGRAM, (DST, UDP_PORT))
        vtx = in_ns(tx, bound, socket.SOCK_DGRAM, (SRC, UDP_PORT))
        for i in range(1, ROUNDS + 1):  # 設定輪流跑，避免機器狀態只影響其中一種
            for name in SETUPS:
                video, bins = round_(road, listener, vtx, vrx, name)
                save(out, f"video_{name}_{i}.csv", ["n", "sent_s", "one_way_ms"],
                     [(n, f"{at:.4f}", "" if v is None else f"{v:.2f}") for n, at, v in video])
                save(out, f"road_{name}_{i}.csv", ["t", "upload_bytes", "queue_max", "video_drops", "upload_drops"],
                     [(f"{k / 10:.1f}", *b) for k, b in enumerate(bins)])
                result[name].append(digest(video, bins))
                print(i, name, json.dumps(result[name][-1]), flush=True)
                time.sleep(1)
    finally:
        stop.set()
        if relay:
            relay.join(1)
        for ns, *_ in NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    version = subprocess.run(["ip", "-V"], capture_output=True, text=True).stdout.strip()
    summary = {
        "quick": QUICK, "one_way_delay_ms": DELAY * 1000, "video": {"gap_ms": GAP * 1000, "ip_bytes": SIZE},
        "late_ms": LATE * 1000, "upload_at_s": UPLOAD_AT, "upload_end_s": UPLOAD_END, "settled_s": SETTLED, "total_s": TOTAL,
        "setups": {n: {"rate_bps": r, "queue_limit": q, "split": s, "upload_limit": u} for n, (r, q, s, u) in SETUPS.items()},
        "rounds": result,
        "versions": {"kernel": platform.release(), "python": platform.python_version(), "iproute2": version},
    }
    with open(os.path.join(out, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")


if __name__ == "__main__":
    main()
