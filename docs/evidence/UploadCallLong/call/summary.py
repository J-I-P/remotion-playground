#!/usr/bin/env python3
"""把 5 輪結果整理成 README 的表。用法：python3 docs/evidence/UploadCallLong/call/summary.py"""
import csv, json, os

here = os.path.dirname(os.path.abspath(__file__))
R = [json.load(open(os.path.join(here, f"result_{i}.json"))) for i in range(1, 6)]
for name in R[0]["setups"]:
    a, s = ([r["setups"][name][k] for r in R] for k in ("upload_all", "upload_settled"))
    print(name, {"停 500 ms 以上的次數": [x["holds_over_500"] for x in a], "最久停": [x["longest_hold_ms"] for x in a], "晚多少（中位數）": [x["late_median_ms"] for x in s],
                 "每秒幾張": [x["fps"] for x in s], "kbps": [x["kbps"] for x in s], "高度": [x["height_end"] for x in s], "封包單程": [x["packet_median_ms"] for x in s],
                 "上傳 Mbps": [r["setups"][name]["upload_mbps_settled"] for r in R]})
for i in range(1, 6):
    rows = [list(map(int, r)) for r in list(csv.reader(open(os.path.join(here, f"frames_long500_{i}.csv"))))[1:]]
    first = next(a[0] for a, b in zip(rows, rows[1:]) if a[0] > 15000 and b[0] - a[0] >= 500)
    print(f"long500 第 {i} 輪：上傳開始後 {(first - 15000) / 1000:.1f} 秒，第一次停 500 ms 以上")
