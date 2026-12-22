# AckShort 實測證據

狀態：**尚未實測**。`run_experiment.py` 已寫好，但執行 `sudo python3` 時被這次 Claude 執行環境的權限規則擋下，因此沒有 `tcpdump_raw.txt`、`server_output.txt`、`versions.txt`。片中「約 0.2 秒」仍是 PR 說明記載的上次實測，未經本次重跑確認。

## 執行步驟

需求：Linux、root、iptables、tcpdump、Python 3。

```text
sudo python3 docs/evidence/AckShort/run_experiment.py
```

腳本依序啟動本機 server（127.0.0.1:4000）與 tcpdump（`-i lo -n -tt`），客戶端連線後加入 iptables 規則丟掉長度 120 以上的資料包，寄 100 位元組，0.1 秒後刪除規則。結果寫入同資料夾：`tcpdump_raw.txt`、`server_output.txt`、`versions.txt`。

跑完後請核對：同一段 `seq 1:101` 是否出現兩次、間隔秒數、之後是否有 `ack 101`。數字不同，就修改 `src/shorts/ack/AckShort.tsx` 的 `RECORD` 卡片。
