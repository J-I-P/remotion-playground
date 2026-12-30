"""One lost packet, six photos: one shared queue versus one queue per photo.

A real QUIC connection (macOS Network framework) goes through a UDP relay on this computer that adds DELAY each way
and drops exactly one packet: the one with piece DROP_PIECE of photo DROP_PHOTO. QUIC sends it again by itself.
Mode "one" puts all photos on a single ordered stream, the way a single TCP connection would have to read them.
Mode "own" gives each photo its own stream, the way HTTP/3 does. Everything else is the same.
Everything stays on this computer. No root, no download. Run: python3 run_experiment.py
"""
import csv, json, os, platform, selectors, socket, subprocess, sys, tempfile, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER, RELAY = 46443, 46444
PHOTOS, PIECES, DELAY, ROUNDS = 6, 20, 0.06, 3
DROP_PHOTO, DROP_PIECE = 3, 8


def clock():
    return time.clock_gettime(time.CLOCK_UPTIME_RAW)          # the same clock as DispatchTime in quic_photos.swift


def relay(stop, log):
    front, back = (socket.socket(socket.AF_INET, socket.SOCK_DGRAM) for _ in range(2))
    front.bind(("127.0.0.1", RELAY)); back.bind(("127.0.0.1", 0))
    sel = selectors.DefaultSelector(); sel.register(front, 1); sel.register(back, 1)
    client, waiting, big = None, [], 0
    while not stop.is_set():
        now = clock()
        while waiting and waiting[0][0] <= now:
            _, s, data, to = waiting.pop(0)
            s.sendto(data, to)
        for key, _ in sel.select(0.001):
            data, addr = key.fileobj.recvfrom(65535)
            t = clock()
            if key.fileobj is front:
                client = addr
                waiting.append((t + DELAY, back, data, ("127.0.0.1", SERVER)))
                continue
            if not data[0] & 0x80 and 1000 < len(data) < 1100:  # a packet carrying one 1000-byte piece
                big += 1
                if big == (DROP_PIECE - 1) * PHOTOS + DROP_PHOTO:
                    log["dropped_at"] = t
                    continue
                log["passed"].append(t)
            waiting.append((t + DELAY, front, data, client))
    log["piece_packets"] = big
    front.close(); back.close()


def run(mode, i, exe, p12):
    log, stop = {"passed": []}, threading.Event()
    t = threading.Thread(target=relay, args=(stop, log), daemon=True); t.start()
    f = os.path.join(HERE, f"pieces_{mode}_{i}.csv")
    r = subprocess.run([exe, mode, p12, str(SERVER), str(RELAY), str(PIECES), f], capture_output=True, text=True)
    stop.set(); t.join(2)
    if r.returncode:
        sys.exit(r.stdout + r.stderr)
    res = json.loads(r.stdout.strip().splitlines()[-1])
    rows = list(csv.DictReader(open(f)))
    t0 = float(rows[0]["sent"])
    for x in rows:
        for k in ("sent", "read"):
            x[k] = round(float(x[k]) - t0, 4) if x[k] else ""
        x["took_ms"] = round((x["read"] - x["sent"]) * 1000, 1) if x["read"] != "" else ""
    # When each piece got to the reader's side of the road: the relay cannot read the packets, but one leaves
    # every 30 ms and gets there within 15 ms of being sent. The one packet left over is the piece sent again.
    left = [t - t0 for t in log.pop("passed")]
    for x in rows:
        near = [t for t in left if -0.001 <= t - x["sent"] <= 0.015]
        x["arrived"] = round(near[0] + DELAY, 4) if near else ""
        if near:
            left.remove(near[0])
    gone = [x for x in rows if x["arrived"] == ""]
    assert [(int(x["photo"]), int(x["piece"])) for x in gone] == [(DROP_PHOTO, DROP_PIECE)] and len(left) == 1, (gone, left)
    gone[0]["arrived"] = round(left[0] + DELAY, 4)
    with open(f, "w", newline="") as h:
        w = csv.DictWriter(h, ["n", "photo", "piece", "sent", "arrived", "read", "took_ms"], lineterminator="\n"); w.writeheader(); w.writerows(rows)
    held = [x for x in rows if x["read"] - x["arrived"] > 0.01]
    log.update(held_pieces=len(held), held_photos=sorted({int(x["photo"]) for x in held}),
               longest_held_ms=round(max([x["read"] - x["arrived"] for x in held] or [0]) * 1000, 1))
    log["dropped_at"] = round(log["dropped_at"] - t0, 4)
    late = [x for x in rows if x["took_ms"] == "" or x["took_ms"] > 90]
    gaps = {}
    for p in range(1, PHOTOS + 1):
        g = sorted(x["read"] for x in rows if int(x["photo"]) == p and x["read"] != "")
        gaps[p] = round(max(b - a for a, b in zip(g, g[1:])) * 1000)
    res.update(log, late_pieces=len(late), late_photos=sorted({int(x["photo"]) for x in late}),
               first_late={k: late[0][k] for k in ("photo", "piece")} if late else None,
               longest_wait_ms_per_photo=gaps, max_took_ms=max(x["took_ms"] for x in rows if x["took_ms"] != ""))
    return res


def main():
    with tempfile.TemporaryDirectory() as d:
        exe, p12 = os.path.join(d, "quic_photos"), os.path.join(d, "id.p12")
        sdks = "/Library/Developer/CommandLineTools/SDKs"      # the newest SDK may be ahead of the compiler
        sdk = os.environ.get("SDK") or next((f"{sdks}/{x}" for x in ("MacOSX26.sdk", "MacOSX.sdk") if os.path.exists(f"{sdks}/{x}")), "")
        subprocess.run(["xcrun", "swiftc", *(["-sdk", sdk] if sdk else []), "-O", "-o", exe, os.path.join(HERE, "quic_photos.swift")], check=True)
        subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost",
                        "-keyout", f"{d}/k.pem", "-out", f"{d}/c.pem"], check=True, capture_output=True)
        subprocess.run(["openssl", "pkcs12", "-export", "-legacy", "-inkey", f"{d}/k.pem", "-in", f"{d}/c.pem",
                        "-out", p12, "-passout", "pass:test"], check=True, capture_output=True)
        out = {"photos": PHOTOS, "pieces_per_photo": PIECES, "piece_bytes": 1000, "every_ms": 30, "one_way_ms": DELAY * 1000,
               "dropped": {"photo": DROP_PHOTO, "piece": DROP_PIECE}, "macos": platform.mac_ver()[0], "one": [], "own": []}
        for i in range(1, ROUNDS + 1):
            for mode in ("one", "own"):
                out[mode].append(run(mode, i, exe, p12)); print(mode, out[mode][-1], flush=True)
    with open(os.path.join(HERE, "result.json"), "w") as f:
        json.dump(out, f, indent=2); f.write("\n")


main()
