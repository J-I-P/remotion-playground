#!/usr/bin/env python3
"""WindowShort 實測：同樣 100 個封包，「一次一個、等回條」和「連續寄」各花多久。

用法：sudo python3 docs/evidence/WindowShort/run_experiment.py [輸出資料夾]
需要 Linux、root、iproute2、tcpdump、/dev/net/tun。只動自己建立的 network namespace。

做法：兩個 namespace 各有一張 TUN 網卡，本程式在中間轉送 IP 封包，單程固定延遲
50 ms（來回約 100 ms），不丟包、不限頻寬。兩端都是 Linux 核心真正的 TCP。
  normal : 核心預設（初始 cwnd 10，收到回條後逐步放大）
  one    : 寄件端路由設 initcwnd 1、cwnd lock 1，同時最多只有 1 個封包在路上。
           cwnd 上限要等核心存下該目的地的 metrics 才生效，所以先暖身一次，不列入結果
收件端路由設 quickack 1，避免延遲 ACK 讓 one 模式更慢，比較才公平。
時間從寄出第一個位元組起算，到寄件端確認全部資料都收到 ACK 為止，不含握手。
"""
import collections, ctypes, fcntl, json, os, platform, select, socket, struct
import subprocess, sys, threading, time

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
DELAY = 0.050
PACKETS = 100
MSS = 1448  # MTU 1500 - IP 20 - TCP 20 - timestamps 12
RUNS = 3
SRC, DST, PORT = "10.99.0.1", "10.99.0.2", 4000
NS = {"tx": ("ypw_tx", SRC, DST), "rx": ("ypw_rx", DST, SRC)}
SIOCOUTQ = 0x5411
CLONE_NEWNET = 0x40000000
libc = ctypes.CDLL(None, use_errno=True)


def sh(cmd):
    return subprocess.run(cmd.split(), check=True, capture_output=True, text=True).stdout


def enter(ns):  # 只影響目前這條執行緒
    fd = os.open(f"/run/netns/{ns}", os.O_RDONLY)
    if libc.setns(fd, CLONE_NEWNET):
        raise OSError(ctypes.get_errno(), "setns")
    os.close(fd)


def in_ns(ns, fn, *a):
    box = {}

    def run():
        try:
            enter(ns)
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


def relay(a, b, stop):
    """每個封包進來後，等 DELAY 再從另一端送出，順序不變。"""
    q = collections.deque()
    while not stop.is_set():
        wait = max(0, q[0][0] - time.monotonic()) if q else 0.05
        ready, _, _ = select.select([a, b], [], [], wait)
        now = time.monotonic()
        for fd in ready:
            try:
                while True:
                    q.append((now + DELAY, b if fd == a else a, os.read(fd, 2048)))
            except BlockingIOError:
                pass
        while q and q[0][0] <= time.monotonic():
            _, fd, pkt = q.popleft()
            os.write(fd, pkt)


def listener():
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((DST, PORT))
    s.listen(1)
    return s


def transfer(ls):
    size = PACKETS * MSS
    got = []

    def serve():
        c, _ = ls.accept()
        n = 0
        while d := c.recv(65536):
            n += len(d)
        got.append(n)
        c.close()

    t = threading.Thread(target=serve)
    t.start()
    c = in_ns(NS["tx"][0], socket.socket)
    c.connect((DST, PORT))
    time.sleep(0.3)  # 讓握手的封包走完
    t0 = time.monotonic()
    c.sendall(b"x" * size)
    while struct.unpack("i", fcntl.ioctl(c, SIOCOUTQ, b"\0" * 4))[0]:
        time.sleep(0.0005)
    dt = time.monotonic() - t0
    c.close()
    t.join()
    assert got == [size], got
    return dt


def version(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip().splitlines()[0]


def main():
    fds, stop, result = {}, threading.Event(), {}
    try:
        for k, (ns, me, peer) in NS.items():
            sh(f"ip netns add {ns}")
            fds[k] = in_ns(ns, tun)
            sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            sh(f"ip -n {ns} link set tun0 mtu 1500 up")
        sh(f"ip -n {NS['rx'][0]} route change {SRC} dev tun0 src {DST} quickack 1")
        threading.Thread(target=relay, args=(fds["tx"], fds["rx"], stop), daemon=True).start()
        ls = in_ns(NS["rx"][0], listener)
        for mode, opt in (("normal", ""), ("one", "initcwnd 1 cwnd lock 1")):
            sh(f"ip -n {NS['tx'][0]} route change {DST} dev tun0 src {SRC} {opt}")
            keep = 1 if mode == "normal" else 0
            sh(f"ip netns exec {NS['tx'][0]} sysctl -w net.ipv4.tcp_no_metrics_save={keep}")
            if mode == "one":
                transfer(ls)
                time.sleep(1)  # 等暖身連線的 FIN 走完，不混進紀錄
            result[mode] = []
            for i in range(RUNS):
                dump = None
                if i == 0:
                    raw = open(os.path.join(OUT, f"tcpdump_{mode}.txt"), "w")
                    dump = subprocess.Popen(
                        ["ip", "netns", "exec", NS["tx"][0], "tcpdump", "-i", "tun0", "-n", "-ttt", "-l", "tcp"],
                        stdout=raw, stderr=subprocess.DEVNULL)
                    time.sleep(1)
                result[mode].append(round(transfer(ls), 3))
                time.sleep(0.5)
                if dump:
                    dump.terminate()
                    dump.wait()
    finally:
        stop.set()
        for ns, *_ in NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {
        "packets": PACKETS, "bytes": PACKETS * MSS, "one_way_delay_ms": DELAY * 1000,
        "seconds": result,
        "versions": {"kernel": platform.release(), "python": platform.python_version(),
                     "tcpdump": version("tcpdump", "--version"), "iproute2": version("ip", "-V")},
    }
    with open(os.path.join(OUT, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


main()
