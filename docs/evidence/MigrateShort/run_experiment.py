"""Change the sender's address in the middle of a connection: QUIC versus TCP.

QUIC: a real QUIC connection (macOS Network framework) goes through a UDP relay on this computer.
After CHANGE_AT seconds the relay throws its old socket away and sends from another IP address and port,
so the server sees the packets come from a new address in the middle of the connection.
TCP: a program sends the same numbered messages; after CHANGE_AT seconds it can only use the other address.
Everything stays on this computer. No root, no download. Run: python3 run_experiment.py
"""
import csv, json, os, platform, selectors, socket, subprocess, sys, tempfile, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER, RELAY, TCP_PORT = 46433, 46434, 46435
COUNT, EVERY, DELAY, CHANGE_AT, ROUNDS = 300, 0.02, 0.025, 3.0, 3


def second_address():
    for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
        if not i[4][0].startswith("127."):
            return i[4][0]
    sys.exit("needs a second local IPv4 address (Wi-Fi or cable on)")


OTHER = second_address()


def clock():
    return time.clock_gettime(time.CLOCK_UPTIME_RAW)          # the same clock as DispatchTime in quic_echo.swift


def upstream(ip):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.bind((ip, 0))
    return s


def relay(stop, log):
    """client <-> relay <-> server, DELAY each way. Records the connection ID in packets to the server."""
    front = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    front.bind(("127.0.0.1", RELAY))
    back, client, first, changed, waiting, scid = upstream("127.0.0.1"), None, None, False, [], None
    while not stop.is_set():
        now = clock()
        if first and not changed and now - first >= CHANGE_AT:
            old = back.getsockname()
            back.close()                      # the old address is gone, packets sent to it are lost
            back = upstream(OTHER)
            changed = True
            log.update(changed_at=now, same_ip=old[0] == OTHER, same_port=old[1] == back.getsockname()[1])
        while waiting and waiting[0][0] <= now:
            _, to_server, data = waiting.pop(0)
            if to_server:
                back.sendto(data, ("127.0.0.1", SERVER))
            elif client:
                front.sendto(data, client)
        sel = selectors.DefaultSelector()
        sel.register(front, 1); sel.register(back, 1)
        for key, _ in sel.select(0.001):
            data, addr = key.fileobj.recvfrom(65535)
            t = clock()
            if key.fileobj is front:
                client = addr
                if not data[0] & 0x80:        # short header: application data
                    first = first or t
                    cid = data[1:1 + len(scid or b"")].hex()
                    log["ids"].setdefault(cid, [0, 0])[1 if changed else 0] += 1
                waiting.append((t + DELAY, True, data))
            else:
                if data[0] & 0x80:            # long header: the server tells the client its connection ID
                    n = data[5]; m = data[6 + n]; scid = data[7 + n:7 + n + m]
                waiting.append((t + DELAY, False, data))
        sel.close()


def quic(i, exe, p12):
    log, stop = {"ids": {}}, threading.Event()
    t = threading.Thread(target=relay, args=(stop, log), daemon=True)
    t.start()
    f = os.path.join(HERE, f"messages_quic_{i}.csv")
    r = subprocess.run([exe, p12, str(SERVER), str(RELAY), str(COUNT), f], capture_output=True, text=True)
    stop.set(); t.join(2)
    if r.returncode:
        sys.exit(r.stdout + r.stderr)
    res = json.loads(r.stdout.strip().splitlines()[-1])
    rows = list(csv.DictReader(open(f)))
    t0 = float(rows[0]["sent"])
    for x in rows:
        x["sent"] = round(float(x["sent"]) - t0, 4)
        x["back"] = round(float(x["back"]) - t0, 4) if x["back"] else ""
    with open(f, "w", newline="") as h:
        w = csv.DictWriter(h, rows[0].keys(), lineterminator="\n"); w.writeheader(); w.writerows(rows)
    c = log.pop("changed_at") - t0
    ms = [float(x["rtt_ms"]) for x in rows if x["rtt_ms"]]
    backs = sorted(x["back"] for x in rows if x["back"] != "")
    res.update(log, changed_at_s=round(c, 3), median_rtt_ms=sorted(ms)[len(ms) // 2], max_rtt_ms=max(ms),
               longest_silence_ms=round(max(b - a for a, b in zip(backs, backs[1:])) * 1000, 1))
    return res


def tcp(i):
    """The server reports which connection each message arrived on."""
    srv = socket.socket(); srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(("127.0.0.1", TCP_PORT)); srv.listen()
    seen, conns = [], []

    def serve(c, k):
        buf = b""
        while True:
            try:
                d = c.recv(65536)
            except OSError:
                return
            if not d:
                return
            buf += d
            while len(buf) >= 8:
                seen.append((int.from_bytes(buf[:8], "big"), k)); buf = buf[8:]

    def accept():
        while True:
            try:
                c, _ = srv.accept()
            except OSError:
                return
            conns.append(c)
            threading.Thread(target=serve, args=(c, len(conns)), daemon=True).start()
    threading.Thread(target=accept, daemon=True).start()

    def connect(ip):
        s = socket.socket(); s.bind((ip, 0)); s.connect(("127.0.0.1", TCP_PORT)); return s
    s, t0, moved, rebind = connect("127.0.0.1"), clock(), False, None
    for n in range(1, COUNT + 1):
        time.sleep(max(0, t0 + (n - 1) * EVERY - clock()))
        if not moved and clock() - t0 >= CHANGE_AT:
            moved = True
            try:                              # can the live connection take the new address?
                s.bind((OTHER, 0)); rebind = "accepted"
            except OSError as e:
                rebind = f"refused ({e.strerror})"
            old, s = s, connect(OTHER)        # no: only a new connection works from the new address
        s.sendall(n.to_bytes(8, "big"))
    time.sleep(0.3)
    srv.close(); s.close(); old.close()
    return {"accepted": len(conns), "change_address_of_live_connection": rebind,
            "messages_per_connection": [sum(k == j for _, k in seen) for j in range(1, len(conns) + 1)]}


def main():
    with tempfile.TemporaryDirectory() as d:
        exe, p12 = os.path.join(d, "quic_echo"), os.path.join(d, "id.p12")
        sdks = "/Library/Developer/CommandLineTools/SDKs"      # the newest SDK may be ahead of the compiler
        sdk = os.environ.get("SDK") or next((f"{sdks}/{x}" for x in ("MacOSX26.sdk", "MacOSX.sdk") if os.path.exists(f"{sdks}/{x}")), "")
        subprocess.run(["xcrun", "swiftc", *(["-sdk", sdk] if sdk else []), "-O", "-o", exe, os.path.join(HERE, "quic_echo.swift")], check=True)
        subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost",
                        "-keyout", f"{d}/k.pem", "-out", f"{d}/c.pem"], check=True, capture_output=True)
        subprocess.run(["openssl", "pkcs12", "-export", "-legacy", "-inkey", f"{d}/k.pem", "-in", f"{d}/c.pem",
                        "-out", p12, "-passout", "pass:test"], check=True, capture_output=True)
        out = {"messages": COUNT, "every_ms": EVERY * 1000, "one_way_ms": DELAY * 1000, "change_at_s": CHANGE_AT,
               "macos": platform.mac_ver()[0], "quic": [], "tcp": []}
        for i in range(1, ROUNDS + 1):
            out["quic"].append(quic(i, exe, p12)); print(out["quic"][-1], flush=True)
            out["tcp"].append(tcp(i)); print(out["tcp"][-1], flush=True)
    with open(os.path.join(HERE, "result.json"), "w") as f:
        json.dump(out, f, indent=2); f.write("\n")


main()
