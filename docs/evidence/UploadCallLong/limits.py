#!/usr/bin/env python3
"""把實驗 B、C、D 的 5 輪整理成表，並套用 run_limits.py 事先訂的判斷。用法：python3 docs/evidence/UploadCallLong/limits.py"""
import json, os, statistics as st

here = os.path.dirname(os.path.abspath(__file__))
for exp in "BCD":
    R = [json.load(open(os.path.join(here, f"limits_{exp}", f"result_{i}.json"))) for i in range(1, 6)]
    names = list(R[0]["setups"])
    up = {n: st.median(r["setups"][n]["upload_mbps_settled"] for r in R) for n in names}
    print(f"\n實驗 {exp}\n| 設定 | 停 500 ms 以上 | 畫面晚（ms） | 每秒幾張 | 視訊 kbps | 上傳 Mbps | 兩者合計 | 視訊撐不住 | 畫質變差 | 上傳吃虧 |\n|" + " --- |" * 10)
    for n in names:
        S = [r["setups"][n]["upload_settled"] for r in R]
        late = [s["late_median_ms"] for s in S]
        bad = sum(s["holds_over_500"] > 0 or s["late_median_ms"] > 400 for s in S)
        poor = sum(s["kbps"] < 850 for s in S)
        mid = lambda k: st.median(s[k] for s in S)
        print(f"| {n} | {'、'.join(str(s['holds_over_500']) for s in S)} | {mid('late_median_ms'):.0f}（{min(late):.0f} 到 {max(late):.0f}） | {mid('fps'):.0f} | {mid('kbps'):.0f} | {up[n]:.1f} | {st.median(r['setups'][n]['upload_mbps_settled'] + s['kbps'] / 1000 for r, s in zip(R, S)):.1f} "
              f"| {'是' if bad > 2 else '否'}（{bad}/5） | {'是' if poor > 2 else '否'}（{poor}/5） | {'是' if up[n] < 0.9 * max(up.values()) else '否'}（{100 * up[n] / max(up.values()):.0f}%） |")
