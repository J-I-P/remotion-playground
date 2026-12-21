## EP02 DNS 內容審核

受測版本 `1b28475`（#17 合併後），`DnsShort`。檢查整集字幕及分鏡，抽看 6 張 360×640 畫面，未完整播放或重現雙平台指令。保留查號台、門牌、筆記本及 TTL 沙漏的比喻。

### 必修

- **DNS-1｜00:34–00:39** [第 117 行](https://github.com/J-I-P/remotion-playground/blob/1b28475/src/shorts/dns/DnsShort.tsx#L117)「每次查詢都從根開始」與後段快取情境矛盾。即使沒存最終答案，解析器也可能記得下層伺服器。建議改成「這次查號台沒有線索，就從根開始問」。參考 [RFC 1034 §5.3.3](https://www.rfc-editor.org/rfc/rfc1034#section-5.3.3)。
- **DNS-2｜01:52–01:54** [終端機註解](https://github.com/J-I-P/remotion-playground/blob/1b28475/src/shorts/dns/DnsShort.tsx#L688) 把 Non-authoritative answer 解作「答案來自查號台的筆記本」。這個標示無法判斷是否命中快取，也可能是剛查到的答案。建議改成「由查號台代答，可能是剛查的，也可能是快取」。參考 [RFC 1035 §4.1.1 的 AA 欄位](https://www.rfc-editor.org/rfc/rfc1035#section-4.1.1)。

### 建議

- **DNS-3｜01:37** 第 2920 幀「印章」被拆行，第三行字幕碰到下方網域圖示。縮短為「真商店有憑證印章／這把鎖沒有，先別進去」，確認字幕與圖示留白。
- **DNS-4｜01:45–02:00** 第 3395、3570 幀終端機文字偏小。可參照 HTTPS 的放大列，讓觀眾看清 nslookup 和 dig 的重點輸出。

### 驗收

修正後執行 npm run typecheck，重渲染上述時間點確認手機可讀性。回報受測 SHA、各編號處理結果、時間碼與未驗證項目。初審時無法連線至 RFC 網站，請覆核適用資料來源。渲染檔留在暫存環境。
