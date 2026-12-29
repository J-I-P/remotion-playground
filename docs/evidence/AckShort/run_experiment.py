#!/usr/bin/env python3
"""AckShort 實測：第一次寄出的資料在路上掉了，核心多久後重寄，回條又寫什麼。

用法：sudo python3 docs/evidence/AckShort/run_experiment.py [輸出資料夾]
需要 Linux、root、iproute2、tcpdump、/dev/net/tun。只動自己建立的 network namespace。

做法：兩個 namespace 各有一張 TUN 網卡，本程式在中間轉送 IP 封包，不加延遲。
每一輪都丟掉寄件端第一個「有資料」的封包，其他全部照轉。兩端都是 Linux 核心
真正的 TCP，重寄的時機由核心自己決定。
每一輪：連線 → 寄 100 位元組 → 收件端收滿 100 位元組 → 關閉連線。
輸出：tcpdump_1.txt～tcpdump_3.txt（寄件端擷取的原始輸出）、result.json。
"""
import ctypes, fcntl, json, os, platform, re, select, socket, struct
import subprocess, sys, threading, time

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
SIZE = 100
RUNS = 3
SRC, DST, PORT = "10.99.0.1", "10.99.0.2", 4000
NS = {"tx": ("ypa_tx", SRC, DST), "rx": ("ypa_rx", DST, SRC)}
CLONE_NEWNET = 0x40000000
libc = ctypes.CDLL(None, use_errno=True)
to_drop = threading.Event()  # 設定後，丟掉下一個有資料的封包
dropped = []  # 每一輪丟掉的資料長度


def sh(cmd):
    return subprocess.run(cmd.split(), check=True, capture_output=True, text=True).stdout


def in_ns(ns, fn, *a):  # setns 只影響這條執行緒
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


def payload(pkt):
    """IPv4 TCP 封包裡的資料長度，其他封包算 0。"""
    if len(pkt) < 40 or pkt[0] >> 4 != 4 or pkt[9] != 6:
        return 0
    ip = (pkt[0] & 15) * 4
    return struct.unpack("!H", pkt[2:4])[0] - ip - (pkt[ip + 12] >> 4) * 4


def relay(tx, rx, stop):
    while not stop.is_set():
        for fd in select.select([tx, rx], [], [], 0.05)[0]:
            try:
                pkt = os.read(fd, 2048)
            except BlockingIOError:
                continue
            if fd == tx and to_drop.is_set() and payload(pkt) > 0:
                to_drop.clear()
                dropped.append(payload(pkt))
                continue
            os.write(rx if fd == tx else tx, pkt)


def listener():
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((DST, PORT))
    s.listen(1)
    return s


def transfer(ls):
    got = []

    def serve():
        c, _ = ls.accept()
        n = 0
        while n < SIZE and (d := c.recv(4096)):
            n += len(d)
        got.append(n)
        time.sleep(0.5)  # 讓單獨的回條先出現，不跟關閉連線混在一起
        c.close()

    t = threading.Thread(target=serve)
    t.start()
    c = in_ns(NS["tx"][0], socket.socket)
    c.connect((DST, PORT))
    time.sleep(0.3)  # 讓握手的封包走完
    to_drop.set()
    c.sendall(b"x" * SIZE)
    t.join()
    c.close()
    assert got == [SIZE], got
    return got[0]


def read_dump(path):
    """從原始輸出讀出：資料每次寄出的時間、之後第一張回條，都相對第一次寄出。"""
    sent, ack = [], None
    for line in open(path):
        if not line.strip():  # tcpdump 收到結束訊號時會多印一個空行
            continue
        t = float(line.split()[0])
        if f"{SRC}." in line.split(">")[0] and re.search(rf"seq 1:{SIZE + 1}\b", line):
            sent.append(t)
        elif sent and ack is None and f"{DST}.{PORT} >" in line:
            m = re.search(r"ack (\d+)", line)
            ack = {"ack": int(m[1]), "after_first_send_s": round(t - sent[0], 3)}
    return {"sent_at_s": [round(t - sent[0], 3) for t in sent], "receipt": ack}


def version(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip().splitlines()[0]


def main():
    fds, stop, runs = {}, threading.Event(), []
    try:
        for k, (ns, me, peer) in NS.items():
            sh(f"ip netns add {ns}")
            fds[k] = in_ns(ns, tun)
            sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            sh(f"ip -n {ns} link set tun0 mtu 1500 up")
        # 每一輪都像第一次連線，不沿用上一輪記住的往返時間
        sh(f"ip netns exec {NS['tx'][0]} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        threading.Thread(target=relay, args=(fds["tx"], fds["rx"], stop), daemon=True).start()
        ls = in_ns(NS["rx"][0], listener)
        for i in range(1, RUNS + 1):
            path = os.path.join(OUT, f"tcpdump_{i}.txt")
            with open(path, "w") as raw:
                dump = subprocess.Popen(
                    ["ip", "netns", "exec", NS["tx"][0], "tcpdump", "-i", "tun0", "-n", "-tt", "-l", "tcp"],
                    stdout=raw, stderr=subprocess.DEVNULL)
                time.sleep(1)
                got = transfer(ls)
                time.sleep(0.5)
                dump.terminate()
                dump.wait()
            runs.append({"dropped_bytes": dropped[-1], "server_got_bytes": got, **read_dump(path)})
    finally:
        stop.set()
        for ns, *_ in NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {
        "bytes": SIZE, "runs": runs,
        "versions": {"kernel": platform.release(), "python": platform.python_version(),
                     "tcpdump": version("tcpdump", "--version"), "iproute2": version("ip", "-V")},
    }
    with open(os.path.join(OUT, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


main()
