# ReliabilityLong 實測證據

狀態：已實測。圖表取各設定的第 1 輪，由 `make_measured.py` 轉成 `src/long/reliability/measured.ts`。片中另外沿用 WindowShort、AckShort、OrderShort、CongestionShort、UdpShort 的實測。

| 檔案 | 內容 |
| --- | --- |
| `run_congestion.py` | 沿用 CongestionShort 的實驗，換成 BBR 和更長的隊伍 |
| `congestion/` | 上面的輸出，三種設定各 3 輪 |
| `run_streams.py` | 第一個位元組要等多久；掉一個封包，哪些串流要等 |
| `streams/` | 上面的輸出 |
| `run_streams_nodelay.py`、`streams_nodelay/` | 對照組，只多了收件端關閉 Nagle（TCP_NODELAY），片中採用 |
| `pip-freeze.txt` | Python 套件版本 |

## 條件與結果

Linux 6.18.44、Python 3.13.18、aioquic 1.10.0、OpenSSL 3.5.9。單程 50 毫秒。執行版本為 commit `54949f7`，其中 `run_streams.py` 補上忽略收尾時的連線重設錯誤，實驗條件沒有改。全部輪次保留。

第 4 到 10 秒從 8 Mbps 變窄成 1.5 Mbps，共 18 秒：

| 設定 | 變窄前的 RTT（第 2 到 4 秒） | 變窄時的 RTT（第 7 到 9 秒） | 丟掉的封包（3 輪） |
| --- | --- | --- | --- |
| CUBIC，隊伍 20（CongestionShort） | 約 116 毫秒 | 約 264 毫秒 | 78、79、78 |
| CUBIC，隊伍 100 | 約 215 毫秒 | 約 902 毫秒 | 65、65、65 |
| BBR，隊伍 20 | 約 107 毫秒 | 約 130 毫秒 | 651、649、748 |
| BBR，隊伍 100 | 約 114 毫秒 | 約 905 毫秒 | 167、171、180 |

第一個位元組（毫秒，3 輪）：

| 方式 | 收件端關閉 Nagle（採用） | 沒關 |
| --- | --- | --- |
| TCP | 203、201、201 | 202、201、201 |
| TCP + TLS 1.3 | 306、304、304 | 450、447、448 |
| QUIC | 210、209、207 | 209、211、208 |

5 條串流輪流寄 150 塊，丟掉同樣的 3 塊，晚超過 70 毫秒的塊數（3 輪都相同）：

| 方式 | 遲到 | 其中沒掉的 | 其中屬於別條串流的 |
| --- | --- | --- | --- |
| 共用一條 TCP | 18 | 15 | 12 |
| QUIC | 6 | 3 | 0 |

## 閱讀時請注意

- 網路是模擬的，單一連線，只試了一種變窄的方式，不能說 BBR 普遍比較好或比較差。
- BBR 主要靠控制寄出的速率，不要拿它的 cwnd 和 CUBIC 比。
- Linux 6.18 的 BBR 用最近 10 趟裡最快的速度當頻寬（`net/ipv4/tcp_bbr.c` 的 `bbr_bw_rtts`）。這可能是變窄後降不下來的原因，但只是依原始碼的推論，沒有另外量測，片中沒有提。
- TCP 那組是自己定義的格式共用一條連線，不是真正的 HTTP/2。
- aioquic 在使用者空間執行，這裡只比「要等幾趟」和「誰要等」，不比速度。
- QUIC 沒有用 0-RTT。
- 沒關 Nagle 的對照組和 BBR 的內部機制，片中都沒有提。

## 重跑

需要 Linux、root、iproute2、tcpdump、`/dev/net/tun`、`bbr`，以及 `pip install aioquic==1.10.0`。約 6 分鐘。

```text
sudo python3 docs/evidence/ReliabilityLong/run_congestion.py
sudo python3 docs/evidence/ReliabilityLong/run_streams.py
sudo python3 docs/evidence/ReliabilityLong/run_streams_nodelay.py
python3 docs/evidence/ReliabilityLong/make_measured.py
```
