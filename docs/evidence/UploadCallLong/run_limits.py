#!/usr/bin/env python3
"""UploadCallLong 實驗 B、C、D：三招什麼時候會失效？

用法：sudo python3 docs/evidence/UploadCallLong/run_limits.py --exp B|C|D [--quick] [--round N]
路、上傳、真的瀏覽器視訊都沿用 run_call.py，需要的東西也相同。每種設定約 1 分鐘，一次跑一輪。
結果寫到 limits_B/、limits_C/、limits_D/，全部輸出，不挑結果。

事先決定的判斷（跑之前寫好，看到結果後不改）。都看上傳穩定後的時間：
  視訊撐不住：同一張畫面停 500 毫秒以上，或畫面晚的中位數超過 400 毫秒。超過一半的輪數發生才算。
  畫質變差  ：收到的視訊速率不到沒人上傳時（1.7 Mbps）的一半。超過一半的輪數發生才算。
  上傳吃虧  ：上傳速率不到同一組最快設定的 90%（取 5 輪中位數比）。

B 隊伍要多長：一條隊伍，上限 5、10、20、50、100、200、500 個封包。
  找兩件事都沒有發生的範圍：視訊撐不住、上傳吃虧。
C 限速以後，路變窄：隊伍上限都是 500 個。第 CHANGE 秒起，路從 10 Mbps 變成 6 Mbps，只看變窄之後。
  lim85        : 上傳限速在 8.5 Mbps，路一直不變（片中的設定，但視訊換成真的）
  lim75        : 上傳限速在 7.5 Mbps，路一直不變
  lim75_narrow : 同 lim75，路變窄，限速沒有跟著改
  split_narrow : 沒有限速，視訊和上傳分開排，路變窄
D 很多人一起上傳：隊伍上限合計 500 個。「每條連線各排一條」是示範用的輪流放行，不是真正的 fq_codel。
  one_8   : 8 個上傳，全部排同一條
  flow_1、flow_4、flow_8、flow_16 : 1、4、8、16 個上傳，每條連線各排一條，輪流放行
  class_16: 16 個上傳排同一條，視訊自己一條（路口知道誰是視訊）
"""
import collections, os, struct, sys, time

import run_experiment as base
import run_call as call

EXP = sys.argv[sys.argv.index("--exp") + 1]
CHANGE, NARROW = (10.0 if call.QUICK else 30.0), 6_000_000
call.OUT = os.path.join(base.OUT, f"limits_{EXP}", *(["quick"] if call.QUICK else []))
if EXP == "C":
    base.SETTLED = CHANGE + 2

# 名稱: (上傳 {n: 幾個, share: 限速比例, narrow: 路變窄}, 隊伍上限, 排法)
one, flow = (lambda **k: {"n": 1, "share": None, "narrow": False, **k}), "flow"
call.SETUPS = {
    "B": {f"q{n}": (one(), n, False) for n in (5, 10, 20, 50, 100, 200, 500)},
    "C": {"lim85": (one(share=0.85), 500, False), "lim75": (one(share=0.75), 500, False),
          "lim75_narrow": (one(share=0.75, narrow=True), 500, False), "split_narrow": (one(narrow=True), 500, True)},
    "D": {"one_8": (one(n=8), 500, False), **{f"flow_{n}": (one(n=n), 500, flow) for n in (1, 4, 8, 16)}, "class_16": (one(n=16), 500, True)},
}[EXP]


class Queue(base.Queue):
    """split 是 "flow" 時，每條上傳連線各排一條，輪流放行。滿了丟最長那條的最後一個。"""

    def push(self, now, kind, pkt):
        if self.split == flow and kind == base.UPLOAD:
            kind = struct.unpack_from("!H", pkt, (pkt[0] & 15) * 4)[0]  # 來源埠
            self.lines.setdefault(kind, collections.deque())
        super().push(now, kind, pkt)

    def _start(self, now):
        waiting = [k for k, q in self.lines.items() if q]
        if self.split != flow or len(waiting) < 2:
            return super()._start(now)
        order = list(self.lines)
        i = order.index(self.last)
        kind = next(k for k in order[i + 1:] + order[:i + 1] if self.lines[k])
        _, pkt = self.lines[kind].popleft()
        self.last = kind
        self.busy = (now + len(pkt) * 8 / self.rate, kind, pkt)


class Call(call.Call):
    def start(self):
        self.t0 = time.monotonic()
        for _ in range(self.upload["n"]):
            self.go(base.upload, self.listener, self.t0, base.RATE, self.upload["share"], self.got)
        if self.upload["narrow"]:
            self.go(self.narrow)
        return {}

    def narrow(self):
        time.sleep(max(0, self.t0 + CHANGE - time.monotonic()))
        self.road.queue.rate = NARROW


base.Queue, call.Call = Queue, Call

if __name__ == "__main__":
    call.main()
