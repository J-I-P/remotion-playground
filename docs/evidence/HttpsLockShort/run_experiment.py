"""Does the key ever cross the wire? 100 TLS 1.3 connections through a proxy that keeps
every byte. Both ends write down their own secrets; we then look for them in those bytes.
Half of the runs use X25519 (what the paint in the video stands for), half use the default
of this OpenSSL, which may be a hybrid with ML-KEM.
Needs Python 3.8+ with OpenSSL 1.1.1+ and the openssl command. About 5 seconds."""
import hashlib, hmac, json, os, platform, socket, ssl, struct, subprocess, sys, tempfile, threading

RUNS = 100
SECRETS = ["CLIENT_HANDSHAKE_TRAFFIC_SECRET", "SERVER_HANDSHAKE_TRAFFIC_SECRET", "CLIENT_TRAFFIC_SECRET_0", "SERVER_TRAFFIC_SECRET_0"]


def expand(secret, label, size, name):  # HKDF-Expand-Label, RFC 9846 section 7.1
    full = b"tls13 " + label
    info = struct.pack(">HB", size, len(full)) + full + b"\0"
    out, block, i = b"", b"", 1
    while len(out) < size:
        block = hmac.new(secret, block + info + bytes([i]), name).digest()
        out, i = out + block, i + 1
    return out[:size]


def pump(a, b, log):
    while True:
        try:
            data = a.recv(65536)
        except OSError:
            break
        if not data:
            break
        log.append(data)
        b.sendall(data)
    try:
        b.shutdown(socket.SHUT_WR)
    except OSError:
        pass


def keylog(path):
    out = {}
    for line in open(path):
        if not line.startswith("#"):
            label, random, secret = line.split()
            out[label] = (bytes.fromhex(random), bytes.fromhex(secret))
    return out


GROUPS = {29: "X25519", 0x11EC: "X25519MLKEM768", 23: "secp256r1"}


def group(hello):  # key_share group in the ServerHello, the first record the site sends
    at = 5 + 4 + 2 + 32  # record header, handshake header, version, random
    at += 1 + hello[at] + 3 + 2  # session id, cipher, compression, length of the extensions
    while True:
        kind, size = struct.unpack(">HH", hello[at:at + 4])
        if kind == 51:
            number = struct.unpack(">H", hello[at + 4:at + 6])[0]
            return GROUPS.get(number, hex(number))
        at += 4 + size


def once(tmp, cert, key, n):
    logs = [os.path.join(tmp, f"{side}{n}.log") for side in ("server", "client")]
    server = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    server.load_cert_chain(cert, key)
    if n % 2:
        server.set_ecdh_curve("X25519")
    client = ssl.create_default_context(cafile=cert)
    for ctx, log in zip((server, client), logs):
        ctx.minimum_version = ssl.TLSVersion.TLSv1_3
        ctx.keylog_filename = log
    site, middle = socket.create_server(("127.0.0.1", 0)), socket.create_server(("127.0.0.1", 0))

    def serve():
        raw, _ = site.accept()
        with server.wrap_socket(raw, server_side=True) as s:
            assert s.recv(100) == b"password=dot1234"
            s.sendall(b"ok")

    up, down = [], []

    def relay():
        a, _ = middle.accept()
        b = socket.create_connection(site.getsockname())
        back = threading.Thread(target=pump, args=(b, a, down))
        back.start()
        pump(a, b, up)
        back.join()

    threads = [threading.Thread(target=t) for t in (serve, relay)]
    [t.start() for t in threads]
    with client.wrap_socket(socket.create_connection(middle.getsockname()), server_hostname="localhost") as s:
        s.sendall(b"password=dot1234")
        assert s.recv(10) == b"ok"
        cipher, version = s.cipher()[0], s.version()
    [t.join() for t in threads]
    site.close(), middle.close()
    wire = [b"".join(up), b"".join(down)]
    seen = lambda x: any(x in w for w in wire)
    mine, theirs = keylog(logs[1]), keylog(logs[0])
    digest, size = ("sha384", 32) if cipher.endswith("SHA384") else ("sha256", 32 if "CHACHA" in cipher else 16)
    hunted = [mine[s][1] for s in SECRETS]
    hunted += [expand(s, b"key", size, digest) for s in list(hunted)]
    return {
        "version": version, "cipher": cipher, "group": group(wire[1]), "bytes": sum(map(len, wire)),
        "same_on_both_ends": all(mine[s] == theirs[s] for s in SECRETS),
        "keys_found": sum(seen(h) for h in hunted), "keys_hunted": len(hunted),
        "password_found": seen(b"dot1234"),
        "control_client_random_found": seen(mine[SECRETS[0]][0]),  # sent in the clear: proves the search works
    }


with tempfile.TemporaryDirectory() as tmp:
    cert, key = os.path.join(tmp, "c.pem"), os.path.join(tmp, "k.pem")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "1", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost", "-keyout", key, "-out", cert], check=True, capture_output=True)
    runs = [once(tmp, cert, key, n) for n in range(RUNS)]

result = {
    "python": platform.python_version(), "openssl": ssl.OPENSSL_VERSION, "runs": RUNS,
    "versions": sorted({r["version"] for r in runs}), "ciphers": sorted({r["cipher"] for r in runs}),
    "groups": {g: sum(r["group"] == g for r in runs) for g in sorted({r["group"] for r in runs})},
    "bytes_captured_per_run": [min(r["bytes"] for r in runs), max(r["bytes"] for r in runs)],
    "secrets_and_keys_hunted_per_run": runs[0]["keys_hunted"],
    "runs_same_key_on_both_ends": sum(r["same_on_both_ends"] for r in runs),
    "runs_key_found_on_the_wire": sum(r["keys_found"] > 0 for r in runs),
    "runs_password_found_on_the_wire": sum(r["password_found"] for r in runs),
    "runs_control_found_on_the_wire": sum(r["control_client_random_found"] for r in runs),
}
json.dump(result, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "result.json"), "w"), indent=2)
print(json.dumps(result, indent=2))
