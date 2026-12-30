# MigrateShort 實測證據

狀態：已實測。片中 Build it 的兩張格子圖取自兩種模式的第 1 輪，由 `make_measured.py` 轉成 `src/shorts/migrate/measured.ts`。

| 檔案 | 內容 |
| --- | --- |
| `run_experiment.py` | 傳檔案的一端和伺服器，傳到一半換地址 |
| `pieces_*.csv` | 每塊寄出和收到的時間（秒）、走哪一條連線、從哪個地址來。A 是舊地址，B 是新地址 |
| `result.json` | 條件、6 輪摘要與軟體版本 |

## 條件與結果

傳 200 塊，每塊 1000 位元組，每 20 毫秒一塊。2 秒後舊地址不能用了，改從另一個 IP 位址和埠傳。QUIC 單程加 25 毫秒延遲。

| 模式 | 伺服器看到幾條連線（3 輪） | 收到 | 從舊地址、新地址來的塊數 |
| --- | --- | --- | --- |
| TCP | 2、2、2 | 200 | 100、100，分屬兩條連線 |
| QUIC | 1、1、1 | 200，順序正確 | 99、101，同一條連線 |

QUIC 換地址時停頓最久 170.3 毫秒。伺服器有確認過新地址。TCP 的連線沒辦法改地址，系統拒絕了（Invalid argument）。

## 閱讀時請注意

- 兩個地址都在同一台電腦上，沒有真的從 Wi-Fi 換到行動網路。真實的切換會多花時間，也可能先斷訊一下。
- QUIC 換地址時照標準改用備用的連線 ID，所以前後的 ID 不同，伺服器仍認得是同一條連線。片中簡化成同一張號碼牌，總結卡有註明。
- TCP 是測試程式自己重新連線，再從下一塊接著傳。真正的 App 要自己處理這件事，不然就得從頭來。
- TCP 沒有加延遲，所以不比較兩者的快慢，只比較連線數。
- macOS 內建的 QUIC 伺服器在來源地址改變後就不再回應，所以改用 aioquic。不是每套軟體都支援換地址。
- 沒有記錄真實的 IP 位址。

## 重跑

需要 Python 3.8 以上、aioquic 1.2.0，以及第二個本機 IPv4 位址（開著 Wi-Fi 或接網路線）。不需要 root，約 35 秒。

```text
python3 docs/evidence/MigrateShort/run_experiment.py
python3 docs/evidence/MigrateShort/make_measured.py
```
