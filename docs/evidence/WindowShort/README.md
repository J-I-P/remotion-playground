# WindowShort 實測證據

狀態：已實測。片中秒數與方格進度都取自這裡的原始輸出。

| 檔案 | 內容 |
| --- | --- |
| `run_experiment.py` | 建立兩個 network namespace、轉送並延遲封包、量測兩種寄法 |
| `tcpdump_one.txt` | 一次一個封包（第 1 輪）的原始輸出，寄件端擷取 |
| `tcpdump_normal.txt` | 核心預設（第 1 輪）的原始輸出，寄件端擷取 |
| `result.json` | 各 3 輪的秒數與軟體版本 |

## 條件與結果

100 個封包，每個 1448 位元組，共 144,800 位元組。單程延遲 50 毫秒，不丟包、不限頻寬。兩端都是 Linux 核心真正的 TCP。時間從寄出第一個位元組算到全部資料收到 ACK，不含握手。

| 寄法 | 同時在路上的封包 | 秒數（3 輪） |
| --- | --- | --- |
| 一次一個（`cwnd lock 1`） | 最多 1 個 | 10.052、10.055、10.054 |
| 核心預設 | 首批 10 個，最多 50 個 | 0.461、0.460、0.461 |

片中採用第 1 輪封包紀錄的最後一個 ACK：10.052 秒與 0.461 秒，逐封時間在 `src/shorts/window/measured.ts`。

## 限制

- 延遲由程式模擬，不是真實網際網路。延遲、頻寬或丟包不同，倍數就會不同。
- 「一次一個」是為了對照而限制核心，一般 TCP 不會這樣傳。
- 收件端設 `quickack 1`，避免延遲 ACK 讓「一次一個」更慢。

## 重跑

需要 Linux、root、iproute2、tcpdump、`/dev/net/tun`，約 50 秒。

```text
sudo python3 docs/evidence/WindowShort/run_experiment.py
```
