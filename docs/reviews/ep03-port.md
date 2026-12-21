## EP03 Port 內容審核

受測版本 `1b28475`（#18），`PortShort`。檢查整集字幕及分鏡，抽看 7 張 360×640 畫面，未完整播放。保留大樓、門牌、窗口、HTTP 80 與 HTTPS 443，以及朋友開啟 localhost 的例子。

### 必修

- **PORT-1｜00:53–00:57** [第 104 行](https://github.com/J-I-P/remotion-playground/blob/1b28475/src/shorts/port/PortShort.tsx#L104)「門牌固定是 127.0.0.1」排除了 IPv6。本機 Node.js 24.22.3 的 dns.lookup 開啟 all 後同時得到 ::1 與 127.0.0.1。建議用「localhost 指自己這台電腦／常見門牌是 127.0.0.1」。圖中保留 IPv4 範例即可。參考 [RFC 6761 §6.3](https://www.rfc-editor.org/rfc/rfc6761#section-6.3)。
- **PORT-2｜00:44–00:53、01:03–01:12、01:45–01:51** [故事](https://github.com/J-I-P/remotion-playground/blob/1b28475/src/shorts/port/PortShort.tsx#L102-L107)和[終端機](https://github.com/J-I-P/remotion-playground/blob/1b28475/src/shorts/port/PortShort.tsx#L592-L601)容易讓人以為 npm run dev 必定使用 3000，遭占用就自動改用 3001。實際由專案腳本與工具設定決定。建議說「這個專案用 3000 號窗口」「這個工具發現窗口被占用，改試 3001」。示範請註明使用的工具及條件，未實測的輸出標示為示意。參考 [npm run](https://docs.npmjs.com/cli/v11/commands/npm-run/) 和 [Vite server.port](https://vite.dev/config/server-options#server-port)。

### 建議

- **PORT-3｜00:55** 第 1660 幀「腦」單字落到下一行，配合 PORT-1 縮短並檢查手機排版。
- **PORT-4｜01:44** 第 3120 幀把 curl (7) 直接解讀成沒有程式監聽。[curl 錯誤碼 7](https://curl.se/libcurl/c/libcurl-errors.html) 只表示連線失敗。可改為「連線失敗，可能沒人在監聽」。示範前說明需先讓 3000 閒置，本機測試有服務時回傳 HTTP 200。

### 驗收

修正後執行 npm run typecheck，重渲染上述時間點確認手機可讀性。回報受測 SHA、各編號處理結果、時間碼與未驗證項目。初審時無法連線至 RFC 網站，請覆核適用資料來源。渲染檔留在暫存環境。
