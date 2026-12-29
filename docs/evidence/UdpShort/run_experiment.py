#!/usr/bin/env python3
"""UdpShort 實測：即時畫面在路上掉了幾格，補寄（TCP）和不補（UDP）各會怎樣。

用法：sudo python3 docs/evidence/UdpShort/run_experiment.py [輸出資料夾]
需要 Linux、root、iproute2、/dev/net/tun。只動自己建立的 network namespace。約 90 秒。

做法：寄件程式每 40 ms 寄出一格（1000 位元組，開頭 4 位元組是編號），共 250 格、10 秒，
像每秒 25 格的即時畫面。兩個 namespace 之間由本程式轉送，單程固定 50 ms。
同一份名單上的格子，第一次經過時丟掉，兩種模式丟的格子完全相同，重寄的不再丟。
名單由固定種子選出：8 個單獨的，加上一段連續 5 格。兩端都是 Linux 核心真正的 TCP / UDP。
  tcp : 開 TCP_NODELAY，一格一個封包，核心會補寄
  udp : 一格一個封包，不補寄
每種各 3 輪，全部輸出。寄件與收件用同一個時鐘。

輸出：
  frames_<模式>_<輪>.csv  每格的寄出時間、收件程式讀到的時間、晚了幾毫秒（沒收到留空）
  result.json             丟掉的名單、摘要與軟體版本
"""
import collections, csv, ctypes, fcntl, json, os, platform, random, select, socket, struct
import subprocess, sys, threading, time

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
DELAY, EVERY = 0.050, 0.040
COUNT, SIZE, ROUNDS = 250, 1000, 3
_rng = random.Random(9)
BURST = list(range(150, 155))
DROP = sorted(_rng.sample([i for i in range(20, 240, 5) if not 135 <= i <= 170], 8) + BURST)
SRC, DST, PORT = "10.99.0.1", "10.99.0.2", 4000
NS = {"tx": ("ypu_tx", SRC, DST), "rx": ("ypu_rx", DST, SRC)}
libc = ctypes.CDLL(None, use_errno=True)


def frame(i):
    return struct.pack("!I", i) + bytes(SIZE - 4)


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
        self.reset()

    def reset(self):
        self.todo, self.dropped = set(DROP), []

    def run(self, stop):
        try:
            q = collections.deque()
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
                            if len(body) >= SIZE:
                                i = struct.unpack("!I", body[:4])[0]
                                if i in self.todo:
                                    self.todo.discard(i)
                                    self.dropped.append(i)
                                    continue
                            q.append((now + DELAY, self.rx if fd == self.tx else self.tx, pkt))
                    except BlockingIOError:
                        pass
                while q and q[0][0] <= time.monotonic():
                    _, fd, pkt = q.popleft()
                    os.write(fd, pkt)
        except BaseException as e:
            self.error = e


def bound(kind):
    s = socket.socket(socket.AF_INET, kind)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((DST, PORT))
    if kind == socket.SOCK_STREAM:
        s.listen(1)
    return s


def pace(send):
    sent, t0 = {}, time.monotonic() + 0.05
    for i in range(1, COUNT + 1):
        time.sleep(max(0, t0 + (i - 1) * EVERY - time.monotonic()))
        sent[i] = time.monotonic()
        send(frame(i))
    return t0, sent


def tcp(server):
    got = {}

    def serve():
        c, _ = server.accept()
        buf = b""
        while d := c.recv(65536):
            at, buf = time.monotonic(), buf + d
            while len(buf) >= SIZE:
                got[struct.unpack("!I", buf[:4])[0]] = at
                buf = buf[SIZE:]
        c.close()

    t = threading.Thread(target=serve)
    t.start()
    c = in_ns(NS["tx"][0], socket.socket)
    c.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    c.connect((DST, PORT))
    time.sleep(0.3)
    t0, sent = pace(c.sendall)
    c.shutdown(socket.SHUT_WR)
    t.join(30)
    c.close()
    return t0, sent, got


def udp(server):
    got = {}

    def serve():
        server.settimeout(1)
        try:
            while True:
                d = server.recv(4096)
                got[struct.unpack("!I", d[:4])[0]] = time.monotonic()
        except socket.timeout:
            pass

    c = in_ns(NS["tx"][0], lambda: socket.socket(socket.AF_INET, socket.SOCK_DGRAM))
    t = threading.Thread(target=serve)
    t.start()
    t0, sent = pace(lambda d: c.sendto(d, (DST, PORT)))
    t.join(30)
    c.close()
    return t0, sent, got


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
                road.reset()
                t0, sent, got = fn(server)
                time.sleep(0.5)
                if road.error:
                    raise road.error
                assert sorted(road.dropped) == DROP, road.dropped
                rows = [(i2, round(sent[i2] - t0, 4), round(got[i2] - t0, 4) if i2 in got else "",
                         round((got[i2] - sent[i2]) * 1000, 1) if i2 in got else "") for i2 in range(1, COUNT + 1)]
                save(f"frames_{mode}_{i}.csv", ["n", "sent", "read", "late_ms"], rows)
                ms = [r[3] for r in rows if r[3] != ""]
                result[mode].append({"received": len(ms), "missing": COUNT - len(ms), "median_ms": sorted(ms)[len(ms) // 2],
                                     "max_ms": max(ms), "over_100ms": sum(v > 100 for v in ms), "over_150ms": sum(v > 150 for v in ms)})
                print(mode, i, result[mode][-1], flush=True)
            server.close()
    finally:
        stop.set()
        if relay:
            relay.join(1)
        for ns, *_ in NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {"frames": COUNT, "frame_bytes": SIZE, "every_ms": EVERY * 1000, "one_way_ms": DELAY * 1000,
               "dropped_frames": DROP, "rounds": result,
               "versions": {"kernel": platform.release(), "python": platform.python_version(), "iproute2": version("ip", "-V")}}
    with open(os.path.join(OUT, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


main()
