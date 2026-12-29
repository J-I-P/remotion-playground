#!/usr/bin/env python3
"""UploadCallLong 補測：隊伍上限都是 500 個時，分開排、上傳限速、頻寬加倍各有什麼影響？

用法：sudo python3 docs/evidence/UploadCallLong/run_same_queue.py [--quick]
全部約 6 分鐘。--quick 只確認能跑，結果不能當證據。

原因：run_experiment.py 的 split、limited、faster 用的是 100 個的隊伍，不能直接拿來和
500 個的 long 比。這裡只改隊伍上限，其他條件、流程、150 毫秒的門檻都沿用原本的腳本。
long500 重跑一次當作同一批的對照組。每種 3 輪，全部輸出到 same_queue/，不挑結果。
"""
import os

import run_experiment as base

base.SETUPS = {  # 名稱: (頻寬, 隊伍上限, 分開排, 上傳限速的比例)
    "long500": (base.RATE, 500, False, None),
    "split500": (base.RATE, 500, True, None),
    "limited500": (base.RATE, 500, False, 0.85),
    "faster500": (2 * base.RATE, 500, False, None),
}
base.OUT = os.path.join(base.OUT, "same_queue")

if __name__ == "__main__":
    base.main()
