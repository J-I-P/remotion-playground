# PrivateShort 實測證據

狀態：已實測。片中用兩個結果。開場：第一封信就看得到網站的名字。後段：不說名字，example.com 3 次都拒絕。測試網站的名字和片中一樣，是 `gift.example`。

| 檔案 | 內容 |
| --- | --- |
| `measure.py` | 讓 Chrome 經過一個照原樣轉送的「路上的人」，連到本機的 HTTPS 測試網站，再從經過的位元組裡找字 |
| `result.json` | 無痕 3 輪、一般 1 輪的結果 |
| `noname.py` | 連 example.com 的地址，分別說它的名字、說另一個網站的名字、什麼都不說，各 3 次。只做 TLS 握手 |
| `noname.json` | 上面 9 次的結果 |

## 條件與結果

Google Chrome for Testing 149（Remotion 附的 chrome-headless-shell），macOS，每輪都用全新的設定檔。4 輪的頁面都有正常打開，結果相同：

| 找什麼 | 路上找得到嗎 |
| --- | --- |
| 網站的名字（在第一封信裡） | 找得到 |
| 頁面的路徑 | 找不到 |
| 頁面的文字 | 找不到 |

### 同一個地址，說不說名字（2026-12-31，OpenSSL 4.1.1）

| 說了什麼 | 結果 |
| --- | --- |
| example.com | 3 次都拿到 example.com 的憑證 |
| www.cloudflare.com | 3 次都拿到 www.cloudflare.com 的憑證 |
| 什麼都不說 | 3 次都被拒絕（handshake failure） |

## 來源

- [Chrome 說明：無痕模式如何保護隱私](https://support.google.com/chrome/answer/9845881)：造訪的網站、管理網路的單位和網路業者仍可能看得到活動。瀏覽紀錄不會留在裝置上。
- [RFC 6066 第 3 節](https://www.rfc-editor.org/rfc/rfc6066#section-3)：連線一開始就說出要找的網站名字（SNI），同一個地址上有很多網站時，對方才知道要拿哪一份憑證。

- [RFC 9849](https://www.rfc-editor.org/rfc/rfc9849)（2026 年 3 月）：ECH 把真正的名字鎖起來，外層放服務商的名字。看得出是哪一家服務商，看不出是它底下的哪個網站。

## 相似影片

2026-12-31 搜尋 YouTube。只讀過標題和說明，沒有逐支看完，也沒有取用內容。

| 影片 | 長度 | 說明裡的重點 |
| --- | --- | --- |
| [開了無痕，網站就認不出你嗎？（駭客說人話）](https://www.youtube.com/watch?v=wR4I1Xz-C78) | 60 秒 | 每一站都看得到連去哪個網站，不登入也可能被認出 |
| [開了無痕模式，真的就沒有紀錄了嗎？（小事圖解）](https://www.youtube.com/watch?v=IJQm27VFP8Y) | 79 秒 | 請求一路經過哪些地方 |
| [開無痕，老闆就看不到？（AI 實測分享 Prolink）](https://www.youtube.com/watch?v=i26virHOcJI) | 42 秒 | Chrome 無痕第一頁列出誰看得到 |
| [開了無痕模式，真的沒人看得到？（墨頭說）](https://www.youtube.com/watch?v=yDJqlMLnXew) | 23 秒 | 只講結論 |
| [開「無痕模式」上網真的隱形嗎？（科技好好懂）](https://www.youtube.com/watch?v=XIG0algvc_8) | 65 秒 | 清掉什麼、留下什麼 |

這幾支的說明都沒有提到名字為什麼沒上鎖，也沒有提到自己量過。本集補的就是這兩件事。

## 限制

- 瀏覽器和網站在同一台電腦上，用的是臨時憑證，沒有真的經過 Wi-Fi 或電信公司。
- 這個版本的 Chrome 沒有畫面，`--incognito` 是用參數打開的。清掉瀏覽紀錄這件事是引用 Chrome 說明，沒有實測。
- 測試網站沒有開 ECH，ECH 的效果是引用 RFC，沒有實測。
- 不說名字的結果只代表 example.com 當天的設定。有些伺服器會改給預設的網站。
- 查網址時的 DNS 也可能露出名字，這次沒有測。

## 重跑

```text
CHROME=<Chrome 執行檔路徑> python3 docs/evidence/PrivateShort/measure.py
python3 docs/evidence/PrivateShort/noname.py
```
