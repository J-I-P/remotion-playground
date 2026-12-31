#!/usr/bin/env python3
"""WifiShort 模擬：同一台路由器上，近的手機單獨傳，和遠的手機一起傳，各有多快。

用法：python3 docs/evidence/WifiShort/simulate.py（約幾秒，只用標準函式庫）

依 IEEE 802.11g 的基本規則（DCF）逐次算：想講話的人先等一段，再倒數一個隨機數字，
先數到零的人講一份（1500 位元組），收到回條才算完成。同時數到零就撞在一起，兩邊重來。
不含一次打包很多份（aggregation）、不含掉包、不含路由器自己的公平機制。
"""
import json, os, random, statistics

SLOT, SIFS, DIFS, PREAMBLE = 9, 10, 28, 20  # 微秒，802.11g（只有 g 裝置、短 slot）
CW_MIN, CW_MAX = 15, 1023
PAYLOAD, HEADER, ACK = 1500, 36, 14  # 位元組
SECONDS, RUNS = 20, 3


def frame(rate):  # 一份資料佔用空中的時間
    return PREAMBLE + (PAYLOAD + HEADER) * 8 / rate


def run(rates, seed):
    rnd = random.Random(seed)
    n = len(rates)
    cw = [CW_MIN] * n
    count = [rnd.randint(0, CW_MIN) for _ in rates]
    sent, air, now = [0] * n, [0.0] * n, 0.0
    while now < SECONDS * 1e6:
        step = min(count)
        now += DIFS + step * SLOT
        count = [c - step for c in count]
        talk = [i for i in range(n) if count[i] == 0]
        busy = max(frame(rates[i]) for i in talk) + SIFS + PREAMBLE + ACK * 8 / 6
        now += busy
        for i in talk:
            air[i] += busy
            if len(talk) == 1:
                sent[i] += 1
                cw[i] = CW_MIN
            else:
                cw[i] = min(2 * cw[i] + 1, CW_MAX)
            count[i] = rnd.randint(0, cw[i])
    return {"mbps": [round(s * PAYLOAD * 8 / now, 1) for s in sent],
            "sent": sent, "air_percent": [round(100 * a / now) for a in air]}


CASES = {"near_alone": [54], "near_and_near": [54, 54], "near_and_far": [54, 6]}
out = {"conditions": {"payload_bytes": PAYLOAD, "seconds": SECONDS, "near_rate_mbps": 54, "far_rate_mbps": 6}}
for name, rates in CASES.items():
    runs = [run(rates, seed) for seed in range(1, RUNS + 1)]
    out[name] = {"runs": runs, "median_mbps": [statistics.median(r["mbps"][i] for r in runs) for i in range(len(rates))]}
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "result.json"), "w") as f:
    json.dump(out, f, indent=1)
    f.write("\n")
print(json.dumps(out, indent=1))
