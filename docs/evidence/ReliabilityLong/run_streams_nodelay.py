#!/usr/bin/env python3
"""ReliabilityLong 實測二、三：第一個位元組要等多久；掉一個封包，哪些串流要等。

用法：sudo python3 docs/evidence/ReliabilityLong/run_streams.py
需要 Linux、root、iproute2、/dev/net/tun，以及 Python 套件 aioquic（會一併裝 cryptography）。
只動自己建立的 network namespace。約 1 分鐘。

兩個 namespace 之間由本程式轉送封包，單程固定 50 ms，不限速。TCP 是 Linux 核心的，
QUIC 是 aioquic（使用者空間的實作），所以只比較「要等幾趟」和「誰要等」，不比較速度。

first_byte：從開始連線，到收到對方第一個位元組。每種 3 輪。
  tcp      : TCP 握手 → 請求 → 回應
  tcp_tls  : TCP 握手 → TLS 1.3 → 請求 → 回應
  quic     : QUIC 握手 → 請求 → 回應（不用 0-RTT）
streams：5 條串流輪流寄，每 20 ms 寄一塊（1000 位元組），共 150 塊、3 秒。
  寄出第 31、77、123 塊時，路上丟掉那個封包一次。兩種模式丟的是同樣的塊。每種 3 輪。
  tcp  : 5 條串流共用一條 TCP 連線（HTTP/2 的共用方式，但沒有用 HTTP/2 的格式）
  quic : 一條 QUIC 連線，5 條獨立的 QUIC 串流

輸出到 streams/：
  packets_<模式>_1.csv   first_byte 第 1 輪，每個封包的時間、方向、大小
  chunks_<模式>_<輪>.csv 每一塊的編號、串流、寄出與讀到的時間、晚了幾毫秒、是否被丟過
  result.json            條件、摘要與軟體版本
"""
import asyncio, collections, csv, ctypes, datetime, fcntl, json, os, platform, select, socket, ssl, struct
import subprocess, tempfile, threading, time

import aioquic
from aioquic.asyncio import QuicConnectionProtocol, serve
from aioquic.quic.configuration import QuicConfiguration
from aioquic.quic.connection import QuicConnection
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "streams_nodelay")
DELAY, ROUNDS = 0.050, 3
COUNT, STREAMS, SIZE, EVERY = 150, 5, 1000, 0.020
DROP = [30, 76, 122]  # 從 0 起算
SRC, DST, PORT = "10.99.0.1", "10.99.0.2", 4000
NS = {"tx": ("ypl_tx", SRC, DST), "rx": ("ypl_rx", DST, SRC)}
libc = ctypes.CDLL(None, use_errno=True)


def sh(cmd):
    return subprocess.run(cmd.split(), check=True, capture_output=True, text=True).stdout


def enter(ns):
    fd = os.open(f"/run/netns/{ns}", os.O_RDONLY)
    if libc.setns(fd, 0x40000000):
        raise OSError(ctypes.get_errno(), "setns")
    os.close(fd)


class Task(threading.Thread):
    """在 namespace 裡跑 fn 的執行緒，join 後用 get() 取結果或拋出錯誤。"""

    def __init__(self, ns, fn, *a):
        super().__init__(daemon=True)
        self.job, self.value, self.error = (ns, fn, a), None, None
        self.start()

    def run(self):
        ns, fn, a = self.job
        try:
            enter(ns)
            self.value = fn(*a)
        except BaseException as e:
            self.error = e

    def get(self, timeout=30):
        self.join(timeout)
        if self.error:
            raise self.error
        assert not self.is_alive(), "timeout"
        return self.value


def tun():
    fd = os.open("/dev/net/tun", os.O_RDWR | os.O_NONBLOCK)
    fcntl.ioctl(fd, 0x400454CA, struct.pack("16sH22x", b"tun0", 0x0001 | 0x1000))
    return fd


def body_len(pkt):
    ihl, total = (pkt[0] & 15) * 4, struct.unpack_from("!H", pkt, 2)[0]
    if pkt[9] == 6:
        return total - ihl - (pkt[ihl + 12] >> 4) * 4
    return total - ihl - 8 if pkt[9] == 17 else 0


class Road:
    def __init__(self, tx, rx):
        self.tx, self.rx, self.error = tx, rx, None
        self.armed, self.dropped, self.log = False, 0, []

    def reset(self):
        self.armed, self.dropped, self.log = False, 0, []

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
                            size = body_len(pkt)
                            lose = fd == self.tx and self.armed and size >= SIZE
                            self.log.append((now, "out" if fd == self.tx else "back", size, int(lose)))
                            if lose:
                                self.armed = False
                                self.dropped += 1
                                continue
                            q.append((now + DELAY, self.rx if fd == self.tx else self.tx, pkt))
                    except BlockingIOError:
                        pass
                while q and q[0][0] <= time.monotonic():
                    _, fd, pkt = q.popleft()
                    os.write(fd, pkt)
        except BaseException as e:
            self.error = e


def make_cert(folder):
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, "test")])
    now = datetime.datetime(2026, 1, 1)
    cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
            .serial_number(1).not_valid_before(now).not_valid_after(now + datetime.timedelta(days=3650))
            .sign(key, hashes.SHA256()))
    paths = os.path.join(folder, "cert.pem"), os.path.join(folder, "key.pem")
    with open(paths[0], "wb") as f:
        f.write(cert.public_bytes(serialization.Encoding.PEM))
    with open(paths[1], "wb") as f:
        f.write(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                                  serialization.NoEncryption()))
    return paths


# ---- TCP ----
def listen():
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((DST, PORT))
    s.listen(1)
    s.settimeout(20)
    return s


def tcp_first(ready, cert, tls):
    """收件端：收到請求就回 100 個位元組。"""
    s = listen()
    ready.set()
    c, _ = s.accept()
    c.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)  # 對照組：收件端也關閉 Nagle
    if tls:
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.minimum_version = ssl.TLSVersion.TLSv1_3
        ctx.load_cert_chain(*cert)
        c = ctx.wrap_socket(c, server_side=True)
    c.recv(100)
    c.sendall(b"y" * 100)
    try:
        c.recv(1)
    except OSError:  # 寄件端量完就關閉，沒讀完的資料會讓核心回 RST，不影響計時
        pass
    c.close()
    s.close()


def tcp_ask(tls):
    t0 = time.monotonic()
    c = socket.create_connection((DST, PORT), 20)
    c.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    if tls:
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
        ctx.check_hostname, ctx.verify_mode = False, ssl.CERT_NONE
        ctx.minimum_version = ssl.TLSVersion.TLSv1_3
        c = ctx.wrap_socket(c)
    c.sendall(b"x" * 100)
    c.recv(1)
    t1 = time.monotonic()
    c.close()
    return t0, t1


def tcp_sink(ready):
    s, got = listen(), {}
    ready.set()
    c, _ = s.accept()
    buf = b""
    while d := c.recv(65536):
        at, buf = time.monotonic(), buf + d
        while len(buf) >= SIZE:
            got[struct.unpack("!I", buf[:4])[0]] = at
            buf = buf[SIZE:]
    c.close()
    s.close()
    return got


def chunk(i):
    return struct.pack("!I", i) + bytes(SIZE - 4)


def tcp_pour(road):
    c = socket.create_connection((DST, PORT), 20)
    c.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    time.sleep(0.5)
    sent, t0 = {}, time.monotonic()
    for i in range(COUNT):
        time.sleep(max(0, t0 + i * EVERY - time.monotonic()))
        sent[i], road.armed = time.monotonic(), i in DROP
        c.sendall(chunk(i))
    c.shutdown(socket.SHUT_WR)
    c.recv(1)
    c.close()
    return t0, sent


# ---- QUIC ----
def quic_server(ready, done, cert, handler):
    async def go():
        conf = QuicConfiguration(is_client=False, alpn_protocols=["test"])
        conf.load_cert_chain(*cert)
        server = await serve(DST, PORT, configuration=conf, stream_handler=handler)
        ready.set()
        while not done.is_set():
            await asyncio.sleep(0.02)
        server.close()
        await asyncio.sleep(0.05)

    asyncio.run(go())


def quic_client(work):
    async def go():
        conf = QuicConfiguration(is_client=True, alpn_protocols=["test"], verify_mode=ssl.CERT_NONE, server_name="test")
        loop = asyncio.get_running_loop()
        t0 = time.monotonic()
        transport, proto = await loop.create_datagram_endpoint(
            lambda: QuicConnectionProtocol(QuicConnection(configuration=conf)), local_addr=(SRC, 0))
        proto.connect((DST, PORT))
        await proto.wait_connected()
        value = await work(proto, t0)
        proto.close()
        await proto.wait_closed()
        transport.close()
        return value

    return asyncio.run(go())


def quic_first(ready, done, cert):
    async def answer(reader, writer):
        await reader.read(100)
        writer.write(b"y" * 100)
        writer.write_eof()

    quic_server(ready, done, cert, lambda r, w: asyncio.ensure_future(answer(r, w)))


async def quic_ask(proto, t0):
    reader, writer = await proto.create_stream()
    writer.write(b"x" * 100)
    await reader.read(1)
    return t0, time.monotonic()


def quic_sink(ready, done, cert):
    got = {}

    async def take(reader, _):
        buf = b""
        while d := await reader.read(65536):
            at, buf = time.monotonic(), buf + d
            while len(buf) >= SIZE:
                got[struct.unpack("!I", buf[:4])[0]] = at
                buf = buf[SIZE:]

    quic_server(ready, done, cert, lambda r, w: asyncio.ensure_future(take(r, w)))
    return got


def quic_pour(road):
    async def work(proto, _):
        writers = [(await proto.create_stream())[1] for _ in range(STREAMS)]
        await asyncio.sleep(0.5)
        sent, t0 = {}, time.monotonic()
        for i in range(COUNT):
            await asyncio.sleep(max(0, t0 + i * EVERY - time.monotonic()))
            sent[i], road.armed = time.monotonic(), i in DROP
            writers[i % STREAMS].write(chunk(i))
        await asyncio.sleep(1)
        return t0, sent

    return quic_client(work)


def save(name, fields, rows):
    with open(os.path.join(OUT, name), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(fields)
        w.writerows(rows)


def pair(server, client, quic):
    """先等收件端準備好再開始寄，回傳（寄件端結果, 收件端結果）。"""
    ready, done = threading.Event(), threading.Event()
    rx = Task(NS["rx"][0], server, ready, *((done,) if quic else ()))
    if not ready.wait(10):
        rx.get(1)
    a = Task(NS["tx"][0], client).get()
    done.set()
    return a, rx.get()


def main():
    os.makedirs(OUT, exist_ok=True)
    fds, stop, relay = {}, threading.Event(), None
    first, streams = {}, {}
    try:
        for k, (ns, me, peer) in NS.items():
            sh(f"ip netns add {ns}")
            fds[k] = Task(ns, tun).get()
            sh(f"ip -n {ns} link set lo up")
            sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            sh(f"ip -n {ns} link set tun0 mtu 1500 txqueuelen 1000 up")
            sh(f"ip netns exec {ns} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        road = Road(fds["tx"], fds["rx"])
        relay = threading.Thread(target=road.run, args=(stop,), daemon=True)
        relay.start()
        with tempfile.TemporaryDirectory() as folder:
            cert = make_cert(folder)
            asks = {
                "tcp": (lambda r: tcp_first(r, cert, False), lambda: tcp_ask(False), False),
                "tcp_tls": (lambda r: tcp_first(r, cert, True), lambda: tcp_ask(True), False),
                "quic": (lambda r, d: quic_first(r, d, cert), lambda: quic_client(quic_ask), True),
            }
            for mode, job in asks.items():
                first[mode] = []
                for i in range(1, ROUNDS + 1):
                    road.reset()
                    (t0, t1), _ = pair(*job)
                    first[mode].append(round((t1 - t0) * 1000, 1))
                    if i == 1:
                        save(f"packets_{mode}_1.csv", ["t_ms", "way", "bytes"],
                             [(round((t - t0) * 1000, 1), way, size) for t, way, size, _ in road.log if t <= t1])
                    time.sleep(0.3)
                print(mode, first[mode], flush=True)
            pours = {
                "tcp": (tcp_sink, lambda: tcp_pour(road), False),
                "quic": (lambda r, d: quic_sink(r, d, cert), lambda: quic_pour(road), True),
            }
            for mode, job in pours.items():
                streams[mode] = []
                for i in range(1, ROUNDS + 1):
                    road.reset()
                    (t0, sent), got = pair(*job)
                    if road.error:
                        raise road.error
                    assert road.dropped == len(DROP) and len(got) == COUNT, (road.dropped, len(got))
                    rows = [(n + 1, n % STREAMS + 1, round(sent[n] - t0, 4), round(got[n] - t0, 4),
                             round((got[n] - sent[n]) * 1000, 1), int(n in DROP)) for n in range(COUNT)]
                    save(f"chunks_{mode}_{i}.csv", ["n", "stream", "sent", "read", "late_ms", "dropped"], rows)
                    slow = [r for r in rows if r[4] > 70]
                    streams[mode].append({"max_ms": max(r[4] for r in rows), "median_ms": sorted(r[4] for r in rows)[COUNT // 2],
                                          "over_70ms": len(slow), "over_70ms_not_dropped": sum(not r[5] for r in slow),
                                          "over_70ms_in_other_streams": sum(
                                              r[1] not in {d % STREAMS + 1 for d in DROP if 0 <= r[0] - 1 - d < 40} for r in slow)})
                    print(mode, i, streams[mode][-1], flush=True)
                    time.sleep(0.3)
    finally:
        stop.set()
        if relay:
            relay.join(1)
        for ns, *_ in NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {
        "one_way_ms": DELAY * 1000, "first_byte_ms": first,
        "streams": {"count": COUNT, "streams": STREAMS, "chunk_bytes": SIZE, "every_ms": EVERY * 1000,
                    "dropped_chunks": [n + 1 for n in DROP], "rounds": streams},
        "versions": {"kernel": platform.release(), "python": platform.python_version(),
                     "openssl": ssl.OPENSSL_VERSION, "aioquic": aioquic.__version__},
    }
    with open(os.path.join(OUT, "result.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
