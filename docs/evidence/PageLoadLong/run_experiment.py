#!/usr/bin/env python3
"""PageLoadLong 實測：打開一個網頁，時間花在哪一步？每次只改一件事。

用法：sudo NODE_PATH=<放 playwright 的資料夾> python3 run_experiment.py [輪數] [輸出檔]
需要 Linux、root、iproute2、openssl、Node、Playwright 的 Chromium。只動自己建立的 network namespace。

做法：兩個 namespace 各有一張 TUN 網卡，本程式在中間轉送 IP 封包，加上固定延遲與頻寬上限。
一端是真的 Chromium，另一端是自己的查詢伺服器（DNS）和網站。兩端都是 Linux 核心真正的 TCP。
"""
import collections, ctypes, fcntl, http.server, json, os, platform, select, socket, ssl, statistics
import struct, subprocess, sys, tempfile, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
WEB, BOX = "10.98.0.2", "10.98.0.1"
NAME = "page.test"
SMALL, BIG = 60_000, 2_000_000
MBPS, RTT = 20, 40  # 基準：每秒 20 Mb、來回 40 ms
LOSE = 20  # 中間：掉第 20 個裝滿資料的封包
TAIL = -1  # 最後：掉網頁的最後一個封包
BASE = dict(mbps=MBPS, rtt=RTT, size=SMALL, scheme="https", again=0, lose=0)
CASES = {
    "base": {}, "fast": dict(mbps=MBPS * 10), "near": dict(rtt=RTT // 4), "again": dict(again=1),
    "http": dict(scheme="http"), "loss_middle": dict(lose=LOSE), "loss_last": dict(lose=TAIL),
    "big": dict(size=BIG), "big_fast": dict(size=BIG, mbps=MBPS * 10), "big_near": dict(size=BIG, rtt=RTT // 4),
}
STEPS = ["dns", "connect", "tls", "wait", "download", "total"]


def sh(cmd):
    subprocess.run(cmd.split(), check=True, capture_output=True)


# ---- 網站那一端（在 yp_web 裡執行）----
class Site(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        path = self.path.strip("/").split("?")[0]
        size = int(path) if path.isdigit() else 0
        head = f"HTTP/1.1 {200 if size else 404} X\r\nContent-Type: text/html\r\nCache-Control: no-store\r\nContent-Length: {size}\r\n\r\n"
        # 標頭先單獨送。和內容包在一起時，加密的一大包要全部到齊才能解開，「等回應」會多算一趟
        self.wfile.write(head.encode())
        if size:
            start = b"<!doctype html><title>x</title><link rel=icon href=data:,><!--"
            self.wfile.write(start + os.urandom(size).hex()[: size - len(start) - 3].encode() + b"-->")

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    request_queue_size, daemon_threads = 50, True
    ctx = None

    def finish_request(self, request, addr):  # 加密的握手放在各自的執行緒
        request.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        if self.ctx:
            request = self.ctx.wrap_socket(request, server_side=True)
        super().finish_request(request, addr)

    def handle_error(self, *a):
        pass


def serve(cert):
    tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.load_cert_chain(cert)
    a, b = Server((WEB, 80), Site), Server((WEB, 443), Site)
    b.ctx = tls
    for s in (a, b):
        threading.Thread(target=s.serve_forever, daemon=True).start()
    dns = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    dns.bind((WEB, 53))
    print("ready", flush=True)
    while True:
        q, who = dns.recvfrom(1500)
        end = q.index(0, 12) + 5
        is_a = struct.unpack("!H", q[end - 4:end - 2])[0] == 1
        ans = b"\xc0\x0c" + struct.pack("!HHIH", 1, 1, 60, 4) + socket.inet_aton(WEB) if is_a else b""
        dns.sendto(q[:2] + b"\x81\x80" + struct.pack("!HHHH", 1, int(is_a), 0, 0) + q[12:end] + ans, who)


# ---- 中間的路 ----
def tun(ns):
    box = []

    def run():
        libc = ctypes.CDLL(None, use_errno=True)
        with open(f"/run/netns/{ns}") as n:
            assert libc.setns(n.fileno(), 0x40000000) == 0
        fd = os.open("/dev/net/tun", os.O_RDWR | os.O_NONBLOCK)
        fcntl.ioctl(fd, 0x400454CA, struct.pack("16sH22x", b"tun0", 0x1001))
        box.append(fd)

    t = threading.Thread(target=run)
    t.start(), t.join()
    return box[0]


class Road(threading.Thread):
    """每個方向先照頻寬排隊送出，再等單程延遲。不限制隊伍長度，只在指定時丟一個封包。"""

    def __init__(self, a, b):
        super().__init__(daemon=True)
        self.a, self.b, self.c, self.full, self.dropped = a, b, dict(BASE), 0, 0

    def use(self, case):
        self.c, self.full, self.dropped = case, 0, 0

    def run(self):
        q, free = {self.a: collections.deque(), self.b: collections.deque()}, {self.a: 0, self.b: 0}
        while True:
            due = [d[0][0] for d in q.values() if d]
            select.select([self.a, self.b], [], [], max(0, min(due) - time.monotonic()) if due else 0.05)
            for src, dst in ((self.a, self.b), (self.b, self.a)):
                try:
                    while True:
                        pkt = os.read(src, 2048)
                        if src == self.b and pkt[9] == 6 and len(pkt) > 100:
                            full = len(pkt) == 1500
                            self.full += full
                            last = self.full >= self.c["size"] // 1448 and not full
                            if not self.dropped and (full and self.full == self.c["lose"] or last and self.c["lose"] == TAIL):
                                self.dropped += 1
                                continue
                        free[dst] = max(free[dst], time.monotonic()) + len(pkt) * 8 / self.c["mbps"] / 1e6
                        q[dst].append((free[dst] + self.c["rtt"] / 2000, pkt))
                except BlockingIOError:
                    pass
            for dst, d in q.items():
                while d and d[0][0] <= time.monotonic():
                    os.write(dst, d.popleft()[1])


def main():
    rounds = int(sys.argv[1]) if len(sys.argv) > 1 else 15
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "result.json")
    procs, runs = [], {k: [] for k in CASES}
    tmp = tempfile.mkdtemp()
    cert = os.path.join(tmp, "site.pem")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "2",
                    "-subj", f"/CN={NAME}", "-addext", f"subjectAltName=DNS:{NAME}", "-keyout", cert, "-out", cert + ".crt"], check=True, capture_output=True)
    with open(cert, "a") as f:
        f.write(open(cert + ".crt").read())
    try:
        os.makedirs("/etc/netns/yp_box", exist_ok=True)
        with open("/etc/netns/yp_box/resolv.conf", "w") as f:
            f.write(f"nameserver {WEB}\n")
        fds = []
        for ns, me, peer in (("yp_box", BOX, WEB), ("yp_web", WEB, BOX)):
            sh(f"ip netns add {ns}")
            fds.append(tun(ns))
            sh(f"ip -n {ns} link set lo up")
            sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            sh(f"ip -n {ns} link set tun0 mtu 1500 up")
            sh(f"ip netns exec {ns} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        road = Road(*fds)
        road.start()
        site = subprocess.Popen(["ip", "netns", "exec", "yp_web", sys.executable, __file__, "serve", cert], stdout=subprocess.PIPE, text=True)
        procs.append(site)
        assert site.stdout.readline().strip() == "ready"
        env = {k: v for k, v in os.environ.items() if not k.lower().endswith("_proxy")}
        chrome = subprocess.Popen(["ip", "netns", "exec", "yp_box", "node", os.path.join(HERE, "browse.cjs")],
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env=env)
        procs.append(chrome)
        for r in range(rounds):
            order = list(CASES)[r % len(CASES):] + list(CASES)[:r % len(CASES)]  # 每輪換順序
            for k in order:
                c = {**BASE, **CASES[k]}
                road.use(c)
                chrome.stdin.write(f"{c['scheme']}://{NAME}/{c['size']} {c['again']}\n")
                chrome.stdin.flush()
                got = json.loads(chrome.stdout.readline())
                assert got["bytes"] == c["size"], got
                assert road.dropped == (1 if c["lose"] else 0), road.dropped
                runs[k].append(got)
    finally:
        for p in procs:
            p.terminate()
        for ns in ("yp_box", "yp_web"):
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
        subprocess.run(["rm", "-r", "/etc/netns/yp_box", tmp])
    any_run = runs["base"][0]
    data = {
        "base": BASE, "rounds": rounds,
        "cases": {k: {"change": CASES[k], "protocol": v[0]["protocol"],
                      "median_ms": {s: round(statistics.median(x[s] for x in v), 1) for s in STEPS},
                      "total_range_ms": [round(f(x["total"] for x in v), 1) for f in (min, max)],
                      "total_ms": [round(x["total"], 1) for x in v]} for k, v in runs.items()},
        "versions": {"chromium": any_run["browser"], "kernel": platform.release(), "python": platform.python_version(), "openssl": ssl.OPENSSL_VERSION},
    }
    with open(out, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    for k, v in data["cases"].items():
        print(f"{k:11}", v["median_ms"], v["total_range_ms"], v["protocol"])


if __name__ == "__main__":
    serve(sys.argv[2]) if sys.argv[1:2] == ["serve"] else main()
