# WifiShort 模擬證據

狀態：已用模擬確認。沒有用真的 Wi-Fi 測過。片中只用一個結果：每秒 30 Mb 變 4 Mb。

| 檔案 | 內容 |
| --- | --- |
| `simulate.py` | 依 802.11g 的基本規則（DCF）逐次計算誰先講、講多久 |
| `result.json` | 三種情況各 3 輪的結果 |

## 條件與結果

每份 1500 位元組，每輪 20 秒。近的手機用每秒 54 Mb 講話，遠的用每秒 6 Mb。兩邊都一直有東西要傳。

| 情況 | 近的手機（3 輪中間值） | 另一支 |
| --- | --- | --- |
| 近的自己用 | 30.6 Mb/s | |
| 兩支都在近處 | 15.5 Mb/s | 15.5 Mb/s |
| 一近一遠 | 4.3 Mb/s | 4.3 Mb/s |

一近一遠時，兩邊講的份數幾乎一樣，但遠的佔用約 84% 的時間，近的約 20%（相撞的時間兩邊都算）。片中一次講話的長度，近的 14 格、遠的 58 格，就是照這個比例畫的。

## 來源

- [Ending the Anomaly（USENIX ATC 2017）](https://www.usenix.org/conference/atc17/technical-sessions/presentation/hoilan-jorgesen)：速度不同的裝置會分到一樣多的資料量，等於大家都被拉到最慢的速度。他們實測只有路由器在傳的下載，最慢的那台也佔了約 80% 的時間。同一篇提出平分時間的做法，已放進 Linux。
- [Performance anomaly of 802.11b（INFOCOM 2003）](https://ieeexplore.ieee.org/document/1208921)：最早描述這個現象。

## 限制

- 不含一次打包很多份、同時跟多台講話（Wi-Fi 6）、掉包，也不含路由器平分時間的機制。
- 速度差設成 9 倍。差距越小，影響越小。

## 重跑

```text
python3 docs/evidence/WifiShort/simulate.py
```
