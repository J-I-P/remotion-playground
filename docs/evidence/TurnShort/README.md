# TurnShort 實測證據

狀態：已實測。沒有另外跑，用的是 [UploadCallLong/web](../UploadCallLong/web/README.md) 的紀錄，腳本是 `../UploadCallLong/run_web.py`。
`make_measured.mjs` 把數字寫成 `src/shorts/turn/measured.ts`。

| 片中 | 設定 | 視訊單程 | 開一個網頁 | 上傳 |
| --- | --- | --- | --- | --- |
| 大家排同一條 | long500 | 512 ms | 2123 ms | 8.9 Mbps |
| 分開排，輪流走 | sqm | 22 ms | 165 ms | 7.5 Mbps |

視訊和上傳取 3 輪各自數字的中間值，網頁取 3 輪所有網頁的中位數。

限制：
- 電腦模擬的路，往外每秒 10 Mb，單程 20 ms，隊伍最多 500 個封包。回來的方向不限速。
- `sqm` 用 Linux 核心的 htb 把出口限在每秒 9 Mb，再用核心的 fq_codel 以預設值排隊。隊伍要排在路由器裡，它才有得分。上傳變慢，主要是因為這個限制。
- 沒有告訴 fq_codel 誰是視訊、誰是上傳。
- 沒有記錄 fq_codel 丟了幾個封包，片中「丟掉一個」的說明依據是 RFC 8290 和 RFC 8289，不是這次的實測。
- 不是任何一台市售路由器的測試。
