# CongestionShort 實測證據

狀態：已實測。片中 Build it 的曲線與掉信記號取自 main 設定第 1 輪，由 `make_measured.py` 轉成 `src/shorts/congestion/measured.ts`。

| 檔案 | 內容 |
| --- | --- |
| `run_experiment.py` | 建立兩個 network namespace，中間的程式扮演有限速、有排隊上限的路 |
| `samples_*.csv` | 每 20 毫秒讀一次寄件端核心的 TCP_INFO |
| `road_*.csv` | 每 0.1 秒進入、放行、丟掉的封包數，與隊伍最大長度 |
| `drops_*.csv` | 每個被丟掉的封包：時間與 TCP 序號 |
| `tcpdump_main_1.txt.gz` | main 第 1 輪的原始輸出，寄件端擷取 |
| `result.json` | 條件、9 輪摘要與軟體版本 |

## 條件與結果

單程延遲 50 毫秒。路寬 8 Mbps，第 4 秒變成 1.5 Mbps，第 10 秒恢復，第 18 秒結束。隊伍滿了就丟，不用 ECN，轉送程式不通知任何一端。兩端都是 Linux 核心真正的 TCP。執行版本為 commit `d937c20`，每種設定 3 輪，全部保留，參數沒有因結果而調整。

| 設定 | 變窄前 1 秒平均 | 窄路最後 3 秒平均 | 最後 1 秒平均 | 丟包（3 輪） |
| --- | --- | --- | --- | --- |
| main：CUBIC，隊伍 20 | 78.9 | 31.6 | 79.1 | 78、79、78 |
| queue30：CUBIC，隊伍 30 | 83.2 | 37.6 | 82.2 | 90、91、92 |
| reno：Reno，隊伍 20 | 66.1 | 27.8 | 72.4 | 70、68、70 |

平均欄是第 1 輪的壅塞視窗（封包數）。

## 閱讀時請注意

- 變窄前也掉過信：開頭加速過頭，在 0.23 到 0.36 秒丟了 21 個。片中從第 2 秒開始播，畫面有註明略過開頭。
- 恢復後花了約 7 秒才回到原本的量，並在第 17.8 秒再次加到掉信，片中保留。
- 這台核心的預設是 BBR。實測由程式指定 CUBIC 與 Reno，結果不代表 BBR。
- 路是程式模擬的，不是真實網際網路。延遲、路寬或隊伍長度不同，數字就會不同。
- 片中動畫的「減半、每批加 1」是 RFC 5681 的經典規則，CUBIC 的減幅與加法不同（RFC 9438）。

## 重跑

需要 Linux、root、iproute2、tcpdump、`/dev/net/tun`，約 4 分鐘。

```text
sudo python3 docs/evidence/CongestionShort/run_experiment.py
python3 docs/evidence/CongestionShort/make_measured.py
```
