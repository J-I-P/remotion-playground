# PrivateShort 實測證據

狀態：已實測。片中只用一個結果，放在開場：第一封信就看得到網站的名字。測試網站的名字和片中一樣，是 `gift.example`。

| 檔案 | 內容 |
| --- | --- |
| `measure.py` | 讓 Chrome 經過一個照原樣轉送的「路上的人」，連到本機的 HTTPS 測試網站，再從經過的位元組裡找字 |
| `result.json` | 無痕 3 輪、一般 1 輪的結果 |

## 條件與結果

Google Chrome for Testing 149（Remotion 附的 chrome-headless-shell），macOS，每輪都用全新的設定檔。4 輪的頁面都有正常打開，結果相同：

| 找什麼 | 路上找得到嗎 |
| --- | --- |
| 網站的名字（在第一封信裡） | 找得到 |
| 頁面的路徑 | 找不到 |
| 頁面的文字 | 找不到 |

## 來源

- [Chrome 說明：無痕模式如何保護隱私](https://support.google.com/chrome/answer/9845881)：造訪的網站、管理網路的單位和網路業者仍可能看得到活動。瀏覽紀錄不會留在裝置上。
- [RFC 6066 第 3 節](https://www.rfc-editor.org/rfc/rfc6066#section-3)：連線一開始就說出要找的網站名字（SNI），同一個地址上有很多網站時，對方才知道要拿哪一份憑證。

## 限制

- 瀏覽器和網站在同一台電腦上，用的是臨時憑證，沒有真的經過 Wi-Fi 或電信公司。
- 這個版本的 Chrome 沒有畫面，`--incognito` 是用參數打開的。清掉瀏覽紀錄這件事是引用 Chrome 說明，沒有實測。
- 測試網站沒有開 ECH。開了的話，名字也會鎖起來。
- 查網址時的 DNS 也可能露出名字，這次沒有測。

## 重跑

```text
CHROME=<Chrome 執行檔路徑> python3 docs/evidence/PrivateShort/measure.py
```
