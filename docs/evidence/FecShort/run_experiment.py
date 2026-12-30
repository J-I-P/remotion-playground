#!/usr/bin/env python3
"""FecShort 實測：畫面的小塊在路上掉了，多寄一塊備份能不能直接算回來。

用法：python3 docs/evidence/FecShort/run_experiment.py [輸出資料夾]
只需要 Python 3.9 以上，不需要 root。約 65 秒。

做法：寄件程式每 40 ms 寄出一格畫面（隨機資料），共 250 格、10 秒。一格切成 4 塊，
每塊 1000 位元組，一塊一個 UDP 封包。中間的轉送程式讓單程固定 50 ms，並依名單丟封包。
  plain  : 只寄 4 塊
  backup : 再多寄 1 塊備份，內容是 4 塊的 XOR。剛好缺 1 塊時，用收到的 4 塊算回來
名單由固定種子選出，每個封包各有 3% 機率掉。兩種模式掉的資料塊完全相同，
backup 模式的備份塊也同樣會掉。都不重寄。每種各 3 輪，全部輸出。
每一格都和寄出的原始資料逐位元組比對，三個程式在同一台電腦的不同執行緒，走本機的 UDP。

輸出：
  frames_<模式>_<輪>.csv  每格收到幾塊、是否補算、是否和原始資料完全相同、完整時間與晚了幾毫秒
  result.json             條件、丟掉的名單、摘要與軟體版本
"""
import collections, csv, json, os, platform, random, select, socket, struct, sys, threading, time

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
FRAMES, PARTS, SIZE, ROUNDS = 250, 4, 1000, 3
EVERY, DELAY, LOSS, SEED = 0.040, 0.050, 0.03, 10
_rng = random.Random(SEED)
# (格, 塊)。第 5 塊是備份
DROP = [(f, p) for f in range(1, FRAMES + 1) for p in range(1, PARTS + 2) if _rng.random() < LOSS]
HEAD = struct.Struct("!HB")


def xor(blocks):
    v = 0
    for b in blocks:
        v ^= int.from_bytes(b, "big")
    return v.to_bytes(SIZE, "big")


def udp():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 1 << 20)
    s.bind(("127.0.0.1", 0))
    return s


def relay(sock, to, stop, dropped):
    q, drop = collections.deque(), set(DROP)
    while not stop.is_set():
        wait = min(0.02, max(0, q[0][0] - time.monotonic())) if q else 0.02
        if select.select([sock], [], [], wait)[0]:
            d = sock.recv(2048)
            key = HEAD.unpack_from(d)
            if key in drop:
                dropped.append(key)
            else:
                q.append((time.monotonic() + DELAY, d))
        while q and q[0][0] <= time.monotonic():
            sock.sendto(q.popleft()[1], to)


def run(mode, seed):
    data = random.Random(seed)
    parts = {f: [data.getrandbits(SIZE * 8).to_bytes(SIZE, "big") for _ in range(PARTS)] for f in range(1, FRAMES + 1)}
    tx, mid, rx = udp(), udp(), udp()
    got, dropped, stop = [], [], threading.Event()

    def receive():
        while not stop.is_set():
            if select.select([rx], [], [], 0.05)[0]:
                d = rx.recv(2048)
                got.append((time.monotonic(), *HEAD.unpack_from(d), d[HEAD.size:]))

    threads = [threading.Thread(target=relay, args=(mid, rx.getsockname(), stop, dropped)), threading.Thread(target=receive)]
    for t in threads:
        t.start()
    t0, sent = time.monotonic() + 0.05, {}
    for f in range(1, FRAMES + 1):
        packets = parts[f] + ([xor(parts[f])] if mode == "backup" else [])
        time.sleep(max(0, t0 + (f - 1) * EVERY - time.monotonic()))
        sent[f] = time.monotonic()
        for p, b in enumerate(packets, 1):
            tx.sendto(HEAD.pack(f, p) + b, mid.getsockname())
    time.sleep(0.5)
    stop.set()
    for t in threads:
        t.join()
    for s in (tx, mid, rx):
        s.close()

    # 依到達順序重播收件程式的判斷：4 塊到齊，或缺 1 塊但備份在手上，就算完整
    have, done = collections.defaultdict(dict), {}
    for at, f, p, b in got:
        have[f][p] = b
        if f in done or len(have[f]) < PARTS:
            continue
        lost = [p for p in range(1, PARTS + 1) if p not in have[f]]
        full = dict(have[f])
        if lost:
            full[lost[0]] = xor(have[f].values())
        done[f] = (at, bool(lost), [full[p] for p in range(1, PARTS + 1)] == parts[f])
    rows = []
    for f in range(1, FRAMES + 1):
        at, fixed, same = done.get(f, (None, False, False))
        rows.append([f, round(sent[f] - t0, 4), len(have[f]), int(fixed), int(same),
                     "" if at is None else round(at - t0, 4), "" if at is None else round((at - sent[f]) * 1000, 1)])
    # 除了名單上的，不能多掉任何一塊
    count = PARTS + (mode == "backup")
    assert sorted(dropped) == [d for d in DROP if d[1] <= count], "名單沒有如實執行"
    assert len(got) == FRAMES * count - len(dropped), "有名單以外的封包不見了"
    return rows


def main():
    rounds = {"plain": [], "backup": []}
    for r in range(1, ROUNDS + 1):
        for mode in rounds:
            rows = run(mode, r)
            with open(os.path.join(OUT, f"frames_{mode}_{r}.csv"), "w", newline="") as f:
                w = csv.writer(f)
                w.writerow(["frame", "sent_s", "parts_here", "rebuilt", "same_as_sent", "whole_s", "late_ms"])
                w.writerows(rows)
            late = lambda k: [x[6] for x in rows if x[4] and x[3] == k]
            s = {"whole": sum(x[4] for x in rows), "broken": sum(not x[4] for x in rows), "rebuilt": sum(x[3] for x in rows),
                 "max_late_ms": max(late(0)), "max_late_rebuilt_ms": max(late(1), default=None)}
            rounds[mode].append(s)
            print(mode, r, s, flush=True)
    parts_lost = [d for d in DROP if d[1] <= PARTS]
    json.dump({"frames": FRAMES, "parts": PARTS, "part_bytes": SIZE, "every_ms": EVERY * 1000, "one_way_ms": DELAY * 1000,
               "loss": LOSS, "seed": SEED, "dropped_parts": len(parts_lost), "dropped_backups": len(DROP) - len(parts_lost),
               "dropped": DROP, "rounds": rounds,
               "versions": {"python": platform.python_version(), "os": f"{platform.system()} {platform.release()}"}},
              open(os.path.join(OUT, "result.json"), "w"), indent=1)


main()
