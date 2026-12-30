"""The sender's address changes in the middle of a connection: QUIC versus TCP.

A client uploads COUNT numbered pieces to a server, one every EVERY seconds. After CHANGE_AT seconds the client's
first address is gone and it has to go on from another IP address and port.
QUIC (aioquic): the client moves the same connection to the new address with a spare connection ID, as RFC 9000
section 9 describes. TCP: a socket cannot change its address, so the client has to connect again.
The server writes down, for every piece, which connection it came on and which address it came from.
Everything stays on this computer. No root. Needs aioquic 1.2.0 and a second local IPv4 address (Wi-Fi or cable on).
Run: python run_experiment.py
"""
import asyncio, csv, datetime, json, os, platform, socket, ssl, tempfile, threading, time

import aioquic
from aioquic.asyncio.protocol import QuicConnectionProtocol
from aioquic.asyncio.server import serve
from aioquic.quic.configuration import QuicConfiguration
from aioquic.quic.connection import QuicConnection
from aioquic.quic.events import StreamDataReceived
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec

HERE = os.path.dirname(os.path.abspath(__file__))
QUIC_PORT, TCP_PORT = 46453, 46454
COUNT, SIZE, EVERY, DELAY, CHANGE_AT, ROUNDS = 200, 1000, 0.02, 0.025, 2.0, 3
HOME = "127.0.0.1"
OUT = next((i[4][0] for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET) if not i[4][0].startswith("127.")), None)
assert OUT, "needs a second local IPv4 address (Wi-Fi or cable on)"
name = {HOME: "A", OUT: "B"}.get                      # the real addresses are not written to the results


class Slow:
    """A transport that delivers DELAY later, so there is a road to be on when the address changes."""
    def __init__(self, inner):
        self.inner = inner

    def sendto(self, data, addr=None):
        asyncio.get_running_loop().call_later(DELAY, lambda: self.inner.is_closing() or self.inner.sendto(data, addr))

    def __getattr__(self, k):
        return getattr(self.inner, k)


def certificate(d):
    key = ec.generate_private_key(ec.SECP256R1())
    who = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, "localhost")])
    now = datetime.datetime.now(datetime.timezone.utc)
    cert = (x509.CertificateBuilder().subject_name(who).issuer_name(who).public_key(key.public_key()).serial_number(1)
            .not_valid_before(now - datetime.timedelta(days=1)).not_valid_after(now + datetime.timedelta(days=1)).sign(key, hashes.SHA256()))
    with open(f"{d}/c.pem", "wb") as f:
        f.write(cert.public_bytes(serialization.Encoding.PEM))
    with open(f"{d}/k.pem", "wb") as f:
        f.write(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))


async def quic(d):
    seen, server_side, ids = [], [], []
    loop = asyncio.get_running_loop()

    class Server(QuicConnectionProtocol):
        def __init__(self, *a, **k):
            super().__init__(*a, **k)
            server_side.append(self)
            self.number, self.buf, self.came_from = len(server_side), b"", None

        def connection_made(self, transport):
            super().connection_made(Slow(transport))

        def datagram_received(self, data, addr):
            self.came_from = name(addr[0])
            if not data[0] & 0x80:                    # short header: the connection ID the client wrote on it
                cid = data[1:9].hex()
                if not ids or ids[-1] != (cid, self.came_from):
                    ids.append((cid, self.came_from))
            super().datagram_received(data, addr)

        def quic_event_received(self, e):
            if isinstance(e, StreamDataReceived):
                self.buf += e.data
                while len(self.buf) >= SIZE:
                    seen.append((int.from_bytes(self.buf[:4], "big"), loop.time(), self.number, self.came_from))
                    self.buf = self.buf[SIZE:]

    sc = QuicConfiguration(is_client=False, alpn_protocols=["ypinlab"]); sc.load_cert_chain(f"{d}/c.pem", f"{d}/k.pem")
    cc = QuicConfiguration(is_client=True, alpn_protocols=["ypinlab"], verify_mode=ssl.CERT_NONE)  # self-signed, this computer only
    server = await serve("0.0.0.0", QUIC_PORT, configuration=sc, create_protocol=Server)

    class Client(QuicConnectionProtocol):
        def connection_made(self, transport):
            super().connection_made(Slow(transport))

    q = QuicConnection(configuration=cc)
    first, client = await loop.create_datagram_endpoint(lambda: Client(q), local_addr=(HOME, 0))
    client.connect((HOME, QUIC_PORT))
    await client.wait_connected()
    await asyncio.sleep(0.3)
    stream = q.get_next_available_stream_id()
    t0, sent, changed = loop.time(), {}, None

    async def move():
        nonlocal changed
        await asyncio.sleep(CHANGE_AT)

        class Door(asyncio.DatagramProtocol):         # a new socket that hands packets to the same connection
            def datagram_received(self, data, addr):
                client.datagram_received(data, addr)
        new, _ = await loop.create_datagram_endpoint(Door, local_addr=(OUT, 0))
        first.close()                                 # the old address is gone
        client._transport = Slow(new)
        q.change_connection_id()                      # take a spare one, as the standard asks
        changed = loop.time() - t0
    mover = asyncio.ensure_future(move())
    for n in range(1, COUNT + 1):
        await asyncio.sleep(max(0, t0 + (n - 1) * EVERY - loop.time()))
        sent[n] = loop.time()
        q.send_stream_data(stream, n.to_bytes(4, "big") + bytes(SIZE - 4))
        client.transmit()
    await mover
    await asyncio.sleep(0.6)
    path = server_side[0]._quic._network_paths[0]
    res = {"connections_seen_by_server": len(server_side), "pieces": len(seen), "in_order": [s[0] for s in seen] == list(range(1, COUNT + 1)),
           "from_A": sum(s[3] == "A" for s in seen), "from_B": sum(s[3] == "B" for s in seen),
           "connection_ids": [{"id": f"#{sorted({c for c, _ in ids}, key=[c for c, _ in ids].index).index(c) + 1}", "address": a} for c, a in ids],
           "new_address_checked_by_server": bool(path.is_validated and name(path.addr[0]) == "B"), "changed_at_s": round(changed, 3),
           "longest_silence_ms": round(max(b[1] - a[1] for a, b in zip(seen, seen[1:])) * 1000, 1)}
    client.close(); await asyncio.sleep(0.1); server.close()
    return res, [(n, round(sent[n] - t0, 4), *next(((round(t - t0, 4), c, a) for m, t, c, a in seen if m == n), ("", "", ""))) for n in sent]


def tcp():
    srv = socket.socket(); srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(("0.0.0.0", TCP_PORT)); srv.listen()
    seen, conns = [], []

    def read(c, k, a):
        buf = b""
        while True:
            try:
                x = c.recv(65536)
            except OSError:
                return
            if not x:
                return
            buf += x
            while len(buf) >= SIZE:
                seen.append((int.from_bytes(buf[:4], "big"), time.monotonic(), k, a)); buf = buf[SIZE:]

    def accept():
        while True:
            try:
                c, addr = srv.accept()
            except OSError:
                return
            conns.append(c)
            threading.Thread(target=read, args=(c, len(conns), name(addr[0])), daemon=True).start()
    threading.Thread(target=accept, daemon=True).start()

    def go(ip):
        s = socket.socket(); s.bind((ip, 0)); s.connect((HOME, TCP_PORT)); return s
    s, t0, sent, old, answer, changed = go(HOME), time.monotonic(), {}, None, None, None
    for n in range(1, COUNT + 1):
        time.sleep(max(0, t0 + (n - 1) * EVERY - time.monotonic()))
        if old is None and time.monotonic() - t0 >= CHANGE_AT:
            changed = time.monotonic() - t0
            try:                                      # can the live connection take the new address?
                s.bind((OUT, 0)); answer = "accepted"
            except OSError as e:
                answer = f"refused: {e.strerror}"
            old, s = s, go(OUT)                       # no: from the new address only a new connection works
        sent[n] = time.monotonic()
        s.sendall(n.to_bytes(4, "big") + bytes(SIZE - 4))
    time.sleep(0.3)
    srv.close(); s.close(); old.close()
    res = {"connections_seen_by_server": len(conns), "pieces": len(seen), "from_A": sum(x[3] == "A" for x in seen), "from_B": sum(x[3] == "B" for x in seen),
           "pieces_per_connection": [sum(x[2] == k for x in seen) for k in range(1, len(conns) + 1)],
           "move_live_connection_to_new_address": answer, "changed_at_s": round(changed, 3)}
    return res, [(n, round(sent[n] - t0, 4), *next(((round(t - t0, 4), c, a) for m, t, c, a in seen if m == n), ("", "", ""))) for n in sent]


def main():
    out = {"pieces": COUNT, "piece_bytes": SIZE, "every_ms": EVERY * 1000, "quic_one_way_ms": DELAY * 1000, "change_at_s": CHANGE_AT,
           "versions": {"macos": platform.mac_ver()[0], "python": platform.python_version(), "aioquic": aioquic.__version__}, "quic": [], "tcp": []}
    with tempfile.TemporaryDirectory() as d:
        certificate(d)
        for i in range(1, ROUNDS + 1):
            for mode, run in (("quic", lambda: asyncio.run(quic(d))), ("tcp", tcp)):
                res, rows = run()
                out[mode].append(res); print(mode, res, flush=True)
                with open(os.path.join(HERE, f"pieces_{mode}_{i}.csv"), "w", newline="") as f:
                    w = csv.writer(f, lineterminator="\n"); w.writerow(["n", "sent", "received", "connection", "address"]); w.writerows(rows)
    with open(os.path.join(HERE, "result.json"), "w") as f:
        json.dump(out, f, indent=2); f.write("\n")


main()
