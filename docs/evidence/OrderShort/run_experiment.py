#!/usr/bin/env python3
"""OrderShort 實測：路上把封包的順序弄亂，TCP 和 UDP 的程式各讀到什麼順序。

用法：sudo python3 docs/evidence/OrderShort/run_experiment.py [輸出資料夾]
需要 Linux、root、iproute2、tcpdump、/dev/net/tun。只動自己建立的 network namespace。約 30 秒。

做法：兩個 namespace 各有一張 TUN 網卡，本程式在中間轉送 IP 封包，不丟包。去程每個帶資料的
封包隨機走快路（50 ms）或慢路（65 ms），所以後寄的可能先到。亂數種子固定為輪次編號。
回程一律 50 ms。兩端都是 Linux 核心真正的 TCP / UDP。
  tcp : 一次寫入 100 x 1448 位元組，收件程式一直讀到結束
  udp : 連續寄 100 個 1448 位元組的封包，每 1 ms 一個，收件程式一個一個讀
每塊 1448 位元組的開頭 4 位元組是編號 1 到 100，用來核對程式讀到的順序。
每種各 3 輪，全部輸出。

輸出：
  road_<模式>_<輪>.csv  去程封包送達收件端的時間、編號、走哪條路、是否重複
  app_<模式>_<輪>.csv   收件程式讀到每一塊的時間與編號，依讀到的先後
  tcpdump_tcp_1.txt     tcp 第 1 輪，收件端擷取
  result.json           摘要與軟體版本
"""
import csv, ctypes, fcntl, heapq, json, os, platform, random, select, socket, struct
import subprocess, sys, threading, time

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
FAST, SLOW, SLOW_SHARE = 0.050, 0.065, 0.3
COUNT, SIZE, ROUNDS = 100, 1448, 3
SRC, DST, PORT = "10.99.0.1", "10.99.0.2", 4000
NS = {"tx": ("ypo_tx", SRC, DST), "rx": ("ypo_rx", DST, SRC)}
libc = ctypes.CDLL(None, use_errno=True)
DATA = b"".join(struct.pack("!I", i + 1) + bytes([i]) * (SIZE - 4) for i in range(COUNT))


def sh(cmd):
    return subprocess.run(cmd.split(), check=True, capture_output=True, text=True).stdout


def in_ns(ns, fn, *a):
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


def payload(pkt):
    ihl = (pkt[0] & 15) * 4
    if pkt[9] == 6:
        return pkt[ihl + (pkt[ihl + 12] >> 4) * 4:struct.unpack_from("!H", pkt, 2)[0]]
    return pkt[ihl + 8:] if pkt[9] == 17 else b""


class Road:
    def __init__(self, tx, rx):
        self.tx, self.rx, self.error = tx, rx, None
        self.reset(0)

    def reset(self, seed):
        self.rng, self.log, self.seen = random.Random(seed), [], set()

    def run(self, stop):
        try:
            q, n = [], 0
            while not stop.is_set():
                wait = min(0.05, max(0, q[0][0] - time.monotonic())) if q else 0.05
                ready, _, _ = select.select([self.tx, self.rx], [], [], wait)
                now = time.monotonic()
                for fd in ready:
                    try:
                        while True:
                            pkt = os.read(fd, 2048)
                            if pkt[0] >> 4 != 4:
                                continue
                            body = payload(pkt) if fd == self.tx else b""
                            slow = len(body) >= 4 and self.rng.random() < SLOW_SHARE
                            n += 1  # 同時間到的維持原順序
                            heapq.heappush(q, (now + (SLOW if slow else FAST), n, self.rx if fd == self.tx else self.tx, pkt, body[:4], slow))
                    except BlockingIOError:
                        pass
                while q and q[0][0] <= time.monotonic():
                    _, _, fd, pkt, head, slow = heapq.heappop(q)
                    os.write(fd, pkt)
                    if len(head) == 4:
                        i = struct.unpack("!I", head)[0]
                        self.log.append((time.monotonic(), i, "slow" if slow else "fast", int(i in self.seen)))
                        self.seen.add(i)
        except BaseException as e:
            self.error = e


def bound(kind):
    s = socket.socket(socket.AF_INET, kind)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((DST, PORT))
    if kind == socket.SOCK_STREAM:
        s.listen(1)
    return s


def tcp(server):
    got = []

    def serve():
        c, _ = server.accept()
        buf = b""
        while d := c.recv(65536):
            at, buf = time.monotonic(), buf + d
            while len(buf) >= SIZE:
                assert buf[4:SIZE] == bytes([struct.unpack("!I", buf[:4])[0] - 1]) * (SIZE - 4), "內容不符"
                got.append((at, struct.unpack("!I", buf[:4])[0]))
                buf = buf[SIZE:]
        assert not buf
        c.close()

    t = threading.Thread(target=serve)
    t.start()
    c = in_ns(NS["tx"][0], socket.socket)
    c.connect((DST, PORT))
    assert c.getsockopt(socket.IPPROTO_TCP, socket.TCP_MAXSEG) == SIZE
    time.sleep(0.3)
    t0 = time.monotonic()
    c.sendall(DATA)
    c.shutdown(socket.SHUT_WR)
    t.join(30)
    c.close()
    return t0, got


def udp(server):
    got = []

    def serve():
        server.settimeout(1)
        try:
            while True:
                d = server.recv(4096)
                got.append((time.monotonic(), struct.unpack("!I", d[:4])[0]))
        except socket.timeout:
            pass

    t = threading.Thread(target=serve)
    t.start()
    c = in_ns(NS["tx"][0], lambda: socket.socket(socket.AF_INET, socket.SOCK_DGRAM))
    t0 = time.monotonic()
    for i in range(COUNT):
        c.sendto(DATA[i * SIZE:(i + 1) * SIZE], (DST, PORT))
        time.sleep(max(0, t0 + (i + 1) * 0.001 - time.monotonic()))
    t.join(30)
    c.close()
    return t0, got


def late(order):
    """有幾個在更大的編號之後才出現。"""
    top = n = 0
    for i in order:
        n += i < top
        top = max(top, i)
    return n


def save(name, fields, rows):
    with open(os.path.join(OUT, name), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(fields)
        w.writerows(rows)


def version(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip().splitlines()[0]


def main():
    fds, stop, relay = {}, threading.Event(), None
    result = {"tcp": [], "udp": []}
    try:
        for k, (ns, me, peer) in NS.items():
            sh(f"ip netns add {ns}")
            fds[k] = in_ns(ns, tun)
            sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            sh(f"ip -n {ns} link set tun0 mtu 1500 txqueuelen 1000 up")
        sh(f"ip netns exec {NS['tx'][0]} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        road = Road(fds["tx"], fds["rx"])
        relay = threading.Thread(target=road.run, args=(stop,), daemon=True)
        relay.start()
        for mode, fn, kind in (("tcp", tcp, socket.SOCK_STREAM), ("udp", udp, socket.SOCK_DGRAM)):
            server = in_ns(NS["rx"][0], bound, kind)
            for i in range(1, ROUNDS + 1):
                dump = None
                if mode == "tcp" and i == 1:
                    raw = open(os.path.join(OUT, "tcpdump_tcp_1.txt"), "w")
                    dump = subprocess.Popen(["ip", "netns", "exec", NS["rx"][0], "tcpdump", "-i", "tun0", "-n", "-ttt", "-l", "tcp"],
                                            stdout=raw, stderr=subprocess.DEVNULL)
                    time.sleep(1)
                road.reset(i)
                t0, got = fn(server)
                time.sleep(0.5)
                if dump:
                    dump.terminate()
                    dump.wait()
                if road.error:
                    raise road.error
                log = list(road.log)
                save(f"road_{mode}_{i}.csv", ["t", "n", "path", "repeat"], [(round(t - t0, 5), *r) for t, *r in log])
                save(f"app_{mode}_{i}.csv", ["t", "n"], [(round(t - t0, 5), n) for t, n in got])
                first = [n for _, n, _, again in log if not again]
                read = [n for _, n in got]
                result[mode].append({"packets_on_road": len(log), "repeats": sum(r[3] for r in log),
                                     "arrived_late": late(first), "app_blocks": len(read),
                                     "app_late": late(read), "app_in_order": read == list(range(1, COUNT + 1))})
                print(mode, i, result[mode][-1], flush=True)
            server.close()
    finally:
        stop.set()
        if relay:
            relay.join(1)
        for ns, *_ in NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {"count": COUNT, "block_bytes": SIZE, "fast_ms": FAST * 1000, "slow_ms": SLOW * 1000,
               "slow_share": SLOW_SHARE, "rounds": result,
               "versions": {"kernel": platform.release(), "python": platform.python_version(),
                            "tcpdump": version("tcpdump", "--version"), "iproute2": version("ip", "-V")}}
    with open(os.path.join(OUT, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


main()
