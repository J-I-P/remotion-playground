#!/usr/bin/env python3
"""ReliabilityLong 實測一：同一條會變窄的路，隊伍長短不同，CUBIC 和 BBR 各會怎樣。

用法：sudo python3 docs/evidence/ReliabilityLong/run_congestion.py
需要 Linux（核心要有 bbr）、root、iproute2、tcpdump、/dev/net/tun。約 5 分鐘。

直接沿用 docs/evidence/CongestionShort/run_experiment.py，只換掉設定表，其他條件完全相同
（單程 50 ms，8 Mbps 在第 4 秒變成 1.5 Mbps，第 10 秒恢復，隊伍滿了就丟）：
  bbr20    : BBR，隊伍最多 20 個封包
  cubic100 : CUBIC，隊伍最多 100 個封包
  bbr100   : BBR，隊伍最多 100 個封包
CUBIC 和 Reno 配隊伍 20 的結果已在 CongestionShort，不重跑。每種 3 輪，全部輸出到 congestion/。
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "congestion")
os.makedirs(OUT, exist_ok=True)
source = open(os.path.join(HERE, "../CongestionShort/run_experiment.py"), encoding="utf-8").read()
old = 'SETUPS = [("main", "cubic", 20), ("queue30", "cubic", 30), ("reno", "reno", 20)]'
assert source.count(old) == 1
source = source.replace(old, 'SETUPS = [("bbr20", "bbr", 20), ("cubic100", "cubic", 100), ("bbr100", "bbr", 100)]')
sys.argv = [sys.argv[0], OUT]
exec(compile(source, "CongestionShort/run_experiment.py", "exec"), {"__name__": "__main__", "__file__": __file__})
