# OrderShort 實測證據

狀態：已實測。片中只提一個結果：24 封晚到，一封都沒放錯。「聽到三次就補寄」依據 RFC 5681 第 3.2 節，不是這次的實測。兩張照片的重播畫面留在 `Replay.tsx`，取自 tcp 第 1 輪，由 `make_measured.py` 轉成 `src/shorts/order/measured.ts`。

| 檔案 | 內容 |
| --- | --- |
| `run_experiment.py` | 兩個 network namespace，中間的程式讓三成封包走慢路 |
| `road_*.csv` | 每個帶資料的封包送達收件端的時間、編號、走哪條路、是否重複 |
| `app_*.csv` | 收件程式讀到每一塊的時間與編號 |
| `tcpdump_tcp_1.txt` | tcp 第 1 輪的原始輸出，收件端擷取 |
| `result.json` | 條件、6 輪摘要與軟體版本 |

## 條件與結果

每輪 100 塊，每塊 1448 位元組，剛好一個封包。快路 50 毫秒，慢路 65 毫秒，隨機三成走慢路，不丟包。執行版本為 commit `8942fc8`，全部輪次保留。

| 模式 | 比後面的還晚到（3 輪） | 程式讀到的順序 |
| --- | --- | --- |
| TCP | 24、24、23 塊 | 3 輪都是 1 到 100，沒有錯 |
| UDP | 27、23、25 塊 | 和到達順序一樣亂 |

## 閱讀時請注意

- 亂序是刻意製造的，不是真實網路的比例。
- 路上沒有掉包，但 TCP 每輪仍重寄 2 到 3 塊，因為核心把晚到誤判成掉了。片中不說「沒有重寄」，畫面略過重複的封包。
- 兩種模式的寄法不同，不能用來比速度。
- TCP 實際替位元組編號，片中以「封」計數。

## 重跑

需要 Linux、root、iproute2、tcpdump、`/dev/net/tun`，約 30 秒。

```text
sudo python3 docs/evidence/OrderShort/run_experiment.py
python3 docs/evidence/OrderShort/make_measured.py
```
