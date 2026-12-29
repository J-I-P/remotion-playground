#!/usr/bin/env python3
"""CongestionShort 實測：網路突然變窄、之後恢復，Linux 核心的 TCP 怎麼調整寄出的量。

用法：sudo python3 docs/evidence/CongestionShort/run_experiment.py [輸出資料夾]
需要 Linux、root、iproute2、tcpdump、/dev/net/tun。只動自己建立的 network namespace。
約 4 分鐘。

做法：兩個 namespace 各有一張 TUN 網卡，本程式在中間轉送 IP 封包，扮演一條有限速、
有排隊上限的路。兩端都是 Linux 核心真正的 TCP。
  - 去程：先排隊，依當下頻寬一個一個放行，再延遲 50 ms。隊伍滿了，新到的封包直接丟掉。
  - 回程（ACK）：只延遲 50 ms，不限速、不丟。
  - 本程式不會通知任何一端「塞車了」（沒有 ECN、沒有 ICMP）。
頻寬時間表：0 到 NARROW_AT 秒寬，NARROW_AT 到 WIDE_AT 秒窄，之後恢復。
每種設定各跑 ROUNDS 輪，全部輸出，不挑結果：
  main   : CUBIC，隊伍最多 20 個封包（影片採用第 1 輪）
  queue30: CUBIC，隊伍最多 30 個封包（看結論是否依賴隊伍長度）
  reno   : Reno，隊伍最多 20 個封包（RFC 5681 描述的做法）

輸出（時間都從寄出第一個位元組起算）：
  samples_<設定>_<輪>.csv  每 20 ms 讀一次寄件端核心的 TCP_INFO
  road_<設定>_<輪>.csv     每 0.1 秒：進入、放行、丟掉的封包數，與隊伍最大長度
  drops_<設定>_<輪>.csv    每個被丟掉的封包：時間、TCP 序號
  tcpdump_main_1.txt.gz    main 第 1 輪，寄件端擷取
  result.json              條件、摘要與軟體版本
"""
import collections, csv, ctypes, fcntl, gzip, json, os, platform, select, shutil
import socket, struct, subprocess, sys, threading, time

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
DELAY = 0.050
WIDE, NARROW = 8_000_000, 1_500_000  # 位元/秒
NARROW_AT, WIDE_AT, TOTAL = 4.0, 10.0, 18.0
ROUNDS = 3
SETUPS = [("main", "cubic", 20), ("queue30", "cubic", 30), ("reno", "reno", 20)]
SRC, DST, PORT = "10.99.0.1", "10.99.0.2", 4000
NS = {"tx": ("ypc_tx", SRC, DST), "rx": ("ypc_rx", DST, SRC)}
CLONE_NEWNET = 0x40000000
TCP_INFO, TCP_CONGESTION = 11, 13
INFO = {"unacked": 24, "sacked": 28, "lost": 32, "retrans": 36, "rtt_us": 68,
        "ssthresh": 76, "cwnd": 80, "total_retrans": 100}
libc = ctypes.CDLL(None, use_errno=True)


def sh(cmd):
    return subprocess.run(cmd.split(), check=True, capture_output=True, text=True).stdout


def in_ns(ns, fn, *a):
    """在另一條執行緒裡進入 namespace 再執行 fn，不影響主程式。"""
    box = {}

    def run():
        try:
            fd = os.open(f"/run/netns/{ns}", os.O_RDONLY)
            if libc.setns(fd, CLONE_NEWNET):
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


class Road:
    """去程限速加排隊，回程只延遲。t0 設定後才開始照時間表變窄。"""

    def __init__(self, tx, rx):
        self.tx, self.rx = tx, rx
        self.error = None
        self.reset(20)

    def reset(self, limit):
        self.limit, self.t0 = limit, None
        self.log = []  # (時間, "in" / "out" / "drop", 隊伍長度, 序號)

    def rate(self, now):
        if self.t0 is None:
            return WIDE
        return NARROW if NARROW_AT <= now - self.t0 < WIDE_AT else WIDE

    def run(self, stop):
        try:
            self.loop(stop)
        except BaseException as e:
            self.error = e

    def loop(self, stop):
        queue = collections.deque()  # 在路口排隊
        busy = None  # (放行完成時間, 封包)，正在通過窄口的那一個
        flying = collections.deque()  # (送達時間, 封包)，去程
        back = collections.deque()  # 回程
        while not stop.is_set():
            due = [x[0] for x in (busy, flying and flying[0], back and back[0]) if x]
            wait = min(0.05, max(0, min(due) - time.monotonic())) if due else 0.05
            ready, _, _ = select.select([self.tx, self.rx], [], [], wait)
            now = time.monotonic()
            # 先處理已經到時間的放行，再收新的，隊伍長度才正確
            while busy and busy[0] <= now:
                done, pkt = busy
                flying.append((done + DELAY, pkt))
                self.log.append((done, "out", len(queue), None))
                busy = None
                if queue:
                    nxt = queue.popleft()
                    busy = (done + len(nxt) * 8 / self.rate(done), nxt)
            if self.tx in ready:
                try:
                    while True:
                        pkt = os.read(self.tx, 2048)
                        if pkt[0] >> 4 != 4:
                            continue
                        ihl = (pkt[0] & 15) * 4
                        seq = struct.unpack_from("!I", pkt, ihl + 4)[0]
                        if busy is None:
                            busy = (now + len(pkt) * 8 / self.rate(now), pkt)
                        elif len(queue) < self.limit:
                            queue.append(pkt)
                        else:
                            self.log.append((now, "drop", len(queue), seq))
                            continue
                        self.log.append((now, "in", len(queue), seq))
                except BlockingIOError:
                    pass
            if self.rx in ready:
                try:
                    while True:
                        back.append((now + DELAY, os.read(self.rx, 2048)))
                except BlockingIOError:
                    pass
            now = time.monotonic()
            while flying and flying[0][0] <= now:
                os.write(self.rx, flying.popleft()[1])
            while back and back[0][0] <= now:
                os.write(self.tx, back.popleft()[1])


def listener():
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((DST, PORT))
    s.listen(1)
    return s


def transfer(ls, road, cc, limit):
    def serve():
        c, _ = ls.accept()
        try:
            while c.recv(1 << 20):
                pass
        except ConnectionError:
            pass
        c.close()

    server = threading.Thread(target=serve)
    server.start()
    c = in_ns(NS["tx"][0], socket.socket)
    c.setsockopt(socket.IPPROTO_TCP, TCP_CONGESTION, cc.encode())
    c.connect((DST, PORT))
    used = c.getsockopt(socket.IPPROTO_TCP, TCP_CONGESTION, 16).rstrip(b"\0").decode()
    assert used == cc, used
    time.sleep(0.3)  # 讓握手的封包走完
    road.reset(limit)
    t0 = road.t0 = time.monotonic()

    def pour():
        try:
            while time.monotonic() - t0 < TOTAL:
                c.send(b"x" * 65536)
        except OSError:
            pass

    sender = threading.Thread(target=pour)
    sender.start()
    samples, k = [], 0
    while (t := time.monotonic() - t0) < TOTAL:
        raw = c.getsockopt(socket.IPPROTO_TCP, TCP_INFO, 104)
        row = {name: struct.unpack_from("I", raw, at)[0] for name, at in INFO.items()}
        row["in_flight"] = row["unacked"] - row["sacked"] - row["lost"] + row["retrans"]
        samples.append({"t": round(t, 4), "ca_state": raw[1], **row})
        k += 1
        time.sleep(max(0, t0 + k * 0.02 - time.monotonic()))
    log = [(at - t0, *rest) for at, *rest in list(road.log) if at < t0 + TOTAL]
    c.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0))
    c.shutdown(socket.SHUT_RDWR)
    sender.join()
    c.close()
    server.join(5)
    if road.error:
        raise road.error
    return samples, log


def save(name, rows, fields):
    with open(os.path.join(OUT, name), "w", newline="") as f:
        w = csv.DictWriter(f, fields)
        w.writeheader()
        w.writerows(rows)


def bins(log):
    rows = [{"t": round(i / 10, 1), "in": 0, "out": 0, "drop": 0, "queue_max": 0} for i in range(int(TOTAL * 10))]
    for at, kind, length, _ in log:
        row = rows[min(len(rows) - 1, max(0, int(at * 10)))]
        row[kind] += 1
        row["queue_max"] = max(row["queue_max"], length)
    return rows


def digest(samples, log):
    def mean(a, b):
        v = [s["cwnd"] for s in samples if a <= s["t"] < b]
        return round(sum(v) / len(v), 1)

    drops = [at for at, kind, *_ in log if kind == "drop"]
    return {
        "drops": len(drops),
        "drops_before_narrow": sum(d < NARROW_AT for d in drops),
        "first_drop_after_narrow_s": next((round(d, 3) for d in drops if d >= NARROW_AT), None),
        "cwnd_mean": {"last_1s_wide": mean(NARROW_AT - 1, NARROW_AT),
                      "last_3s_narrow": mean(WIDE_AT - 3, WIDE_AT),
                      "last_1s": mean(TOTAL - 1, TOTAL)},
        "total_retrans": samples[-1]["total_retrans"],
    }


def version(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip().splitlines()[0]


def main():
    fds, stop, result = {}, threading.Event(), {}
    relay = None
    try:
        for k, (ns, me, peer) in NS.items():
            sh(f"ip netns add {ns}")
            fds[k] = in_ns(ns, tun)
            sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            sh(f"ip -n {ns} link set tun0 mtu 1500 txqueuelen 1000 up")
            sh(f"ip netns exec {ns} sysctl -w net.ipv4.tcp_ecn=0")
        # 每輪都重新摸索，不沿用上一輪記住的值
        sh(f"ip netns exec {NS['tx'][0]} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        default_cc = sh(f"ip netns exec {NS['tx'][0]} sysctl -n net.ipv4.tcp_congestion_control").strip()
        road = Road(fds["tx"], fds["rx"])
        relay = threading.Thread(target=road.run, args=(stop,), daemon=True)
        relay.start()
        ls = in_ns(NS["rx"][0], listener)
        for name, cc, limit in SETUPS:
            result[name] = []
            for i in range(1, ROUNDS + 1):
                dump = None
                if name == "main" and i == 1:
                    path = os.path.join(OUT, "tcpdump_main_1.txt")
                    raw = open(path, "w")
                    dump = subprocess.Popen(
                        ["ip", "netns", "exec", NS["tx"][0], "tcpdump", "-i", "tun0", "-n", "-ttt", "-s", "96", "tcp"],
                        stdout=raw, stderr=subprocess.DEVNULL)
                    time.sleep(1)
                samples, log = transfer(ls, road, cc, limit)
                time.sleep(1)
                if dump:
                    dump.terminate()
                    dump.wait()
                    raw.close()
                    with open(path, "rb") as a, gzip.open(path + ".gz", "wb") as b:
                        shutil.copyfileobj(a, b)
                    os.remove(path)
                save(f"samples_{name}_{i}.csv", samples, list(samples[0]))
                save(f"road_{name}_{i}.csv", bins(log), ["t", "in", "out", "drop", "queue_max"])
                save(f"drops_{name}_{i}.csv",
                     [{"t": round(at, 4), "seq": seq} for at, kind, _, seq in log if kind == "drop"], ["t", "seq"])
                result[name].append(digest(samples, log))
                print(name, i, result[name][-1], flush=True)
    finally:
        stop.set()
        if relay:
            relay.join(1)
        for ns, *_ in NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {
        "one_way_delay_ms": DELAY * 1000, "wide_bps": WIDE, "narrow_bps": NARROW,
        "narrow_at_s": NARROW_AT, "wide_again_at_s": WIDE_AT, "total_s": TOTAL,
        "setups": {n: {"congestion_control": cc, "queue_limit": q} for n, cc, q in SETUPS},
        "kernel_default_congestion_control": default_cc,
        "rounds": result,
        "versions": {"kernel": platform.release(), "python": platform.python_version(),
                     "tcpdump": version("tcpdump", "--version"), "iproute2": version("ip", "-V")},
    }
    with open(os.path.join(OUT, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


main()
