# UdpShort 實測證據

狀態：已實測。片中 Build it 的兩排長條取自兩種模式的第 1 輪，由 `make_measured.py` 轉成 `src/shorts/udp/measured.ts`。

| 檔案 | 內容 |
| --- | --- |
| `run_experiment.py` | 兩個 network namespace，中間的程式依固定名單丟掉資料格 |
| `frames_*.csv` | 每格的寄出時間、收件程式讀到的時間、晚了幾毫秒（沒收到留空） |
| `result.json` | 條件、丟掉的名單、6 輪摘要與軟體版本 |

## 條件與結果

250 格，每格 1000 位元組，每 40 毫秒寄一格。單程 50 毫秒。兩種模式丟掉相同的 13 格（8 個單獨、1 段連續 5 格），重寄的不再丟。執行版本為 commit `12a4bd2`，全部輪次保留。

| 模式 | 收到（3 輪） | 最晚 | 晚超過 100 毫秒 |
| --- | --- | --- | --- |
| TCP | 250、250、250 格 | 351 毫秒 | 37、37、37 格 |
| UDP | 237、237、237 格 | 51 毫秒 | 0、0、0 格 |

## 閱讀時請注意

- 這是模擬的資料格，不是真的視訊。真實視訊軟體還有緩衝和補救資料，有些會選擇性重傳（RFC 8834 §6.1）。
- UDP 也會停頓：連掉 5 格時，相鄰兩格隔了 240 毫秒。差別是之後立刻回到準時。
- TCP 不會一直落後，補到之後幾格內就追上。
- 數字取決於單程 50 毫秒的設定，路越遠，補寄越慢。

## 重跑

需要 Linux、root、iproute2、`/dev/net/tun`，約 90 秒。

```text
sudo python3 docs/evidence/UdpShort/run_experiment.py
python3 docs/evidence/UdpShort/make_measured.py
```
