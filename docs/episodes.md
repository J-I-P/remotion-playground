# YPinLab 影片主題索引

選題前先查這張表，再查最新 Issue、PR 和遠端分支。按核心問題判斷是否重複。改版、不同結局和試鏡沿用同一列。提案尚未選定時留在 Issue。

| 系列與主題 | 觀眾的問題 | Composition | 來源連結 | 發布連結 |
| --- | --- | --- | --- | --- |
| 實作・自動記帳 | 如何用捷徑把消費資料記到 Pennyworth？ | AutoBookkeepingShort | [程式](../src/shorts/episodes/auto-bookkeeping.tsx) | 待確認 |
| Ask why 01・HTTPS | 鑰匙沒寄出去，兩邊怎麼會有同一把？ | HttpsLockShort | [PR #8](https://github.com/J-I-P/remotion-playground/pull/8) | 待確認 |
| Ask why 02・DNS | 輸入網址後，電腦怎麼找到網站的 IP？ | DnsShort | [程式](../src/shorts/dns/DnsShort.tsx) | 待確認 |
| Ask why 03・Port | 同一個 IP 上，連線怎麼找到對應的服務？ | PortShort | [程式](../src/shorts/port/PortShort.tsx) | 待確認 |
| Ask why 04・TCP 三次握手 | 連線要握手三次，「兩次」為什麼不夠？ | TcpShort | [Issue #16](https://github.com/J-I-P/remotion-playground/issues/16) · [PR #21](https://github.com/J-I-P/remotion-playground/pull/21) | 待確認 |
| Ask why 05・TCP 回條與重寄 | 網路抖了一下，檔案為什麼沒缺一塊？ | AckShort | [Issue #35](https://github.com/J-I-P/remotion-playground/issues/35) | 待確認 |
| Ask why 06・TCP 視窗 | 網速一樣，離得遠為什麼「比較慢」？ | WindowShort | [Issue #33](https://github.com/J-I-P/remotion-playground/issues/33) | 待確認 |
| Ask why 07・TCP 壅塞控制 | 網路塞車了，電腦怎麼知道要慢下來？ | CongestionShort | [Issue #52](https://github.com/J-I-P/remotion-playground/issues/52) | 待確認 |
| Ask why 08・TCP 序號 | 信的順序亂了，照片為什麼沒拼錯？ | OrderShort | [Issue #54](https://github.com/J-I-P/remotion-playground/issues/54) | 待確認 |
| Ask why 09・UDP | 視訊卡了一下，漏掉的畫面為什麼不補？ | UdpShort | [Issue #55](https://github.com/J-I-P/remotion-playground/issues/55) | 待確認 |
| Ask why 10・FEC | 漏掉的那塊，不用重寄也能補回來？ | FecShort | [Issue #66](https://github.com/J-I-P/remotion-playground/issues/66) | 待確認 |
| Ask why 11・QUIC | 走出家門換了網路，連線為什麼沒斷？ | MigrateShort | [Issue #70](https://github.com/J-I-P/remotion-playground/issues/70) | 待確認 |
| Ask why 12・HTTP/3 | 一張圖卡住，其他圖為什麼也要等？ | QueueShort | [Issue #68](https://github.com/J-I-P/remotion-playground/issues/68) | 待確認 |
| Ask why 13・瀏覽器快取 | 網站換了新圖，你為什麼還看到舊的？ | CacheShort | [Issue #72](https://github.com/J-I-P/remotion-playground/issues/72) | 待確認 |
| Ask why 14・播放緩衝 | 網路一不穩，視訊為什麼慢半拍？ | FreezeShort | [Issue #74](https://github.com/J-I-P/remotion-playground/issues/74) | 待確認 |
| Ask why 15・來回與排隊 | 家人在上傳，你開網頁為什麼變慢？ | PageShort | [Issue #76](https://github.com/J-I-P/remotion-playground/issues/76) | 待確認 |
| Ask why 16・分開排隊 | 大家搶著用網路，路由器讓誰先走？ | TurnShort | [Issue #78](https://github.com/J-I-P/remotion-playground/issues/78) | 待確認 |
| Ask why 17・Wi-Fi 輪流 | Wi-Fi 訊號滿格，為什麼還是慢？ | WifiShort | [Issue #81](https://github.com/J-I-P/remotion-playground/issues/81) | 待確認 |
| Ask why 18・共用地址 | 全家共用一個地址，網站回信怎麼找到你？ | ShareShort | [Issue #83](https://github.com/J-I-P/remotion-playground/issues/83) | 待確認 |
| 橫式長片・塞車與排隊 | 有人上傳，視訊為什麼就卡？ | UploadCallLong | [Issue #61](https://github.com/J-I-P/remotion-playground/issues/61) | 待確認 |
| 橫式長片・來回與頻寬 | 網速快十倍，小網頁為什麼沒有比較快？ | PageLoadLong | [程式](../src/long/pageload/PageLoadLong.tsx) | 待確認 |
| 橫式長片・誰看得到你 | 用了 https，誰還看得到你？ | WhoSeesLong | [程式](../src/long/whosees/WhoSeesLong.tsx) | 待確認 |
| 橫式寓言 01・燈塔上的抄寫員 | 長期金鑰外洩後，過去的通訊還安全嗎？ | ForwardSecrecyEp01A / B | [分支 commit](https://github.com/J-I-P/remotion-playground/commit/ec3e821) | 待確認 |

本表只記錄做過的題目與來源連結，供去重使用，不寫進度。進度看 Issue 與 PR，排程與發布看 Project。Claude 在製作 PR 中新增或更新本集，附選題 Issue 或來源。只有作者確認或取得公開連結才記為已發布。資料有落差時以實際分支、PR 與作者決定為準。
