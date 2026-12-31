# CacheShort 實測證據

狀態：已實測。片中只提一個結果：期限內按重新整理，Chrome 沒去問那張圖。五張卡片的重播畫面留在 `src/shorts/cache/Replay.tsx`，之後給長片用，數字由 `make_measured.mjs` 轉成 `src/shorts/cache/measured.ts`。

| 檔案 | 內容 |
| --- | --- |
| `run_experiment.mjs` | 開一個本機網站，再用真的 Chrome（Remotion 附的 chrome-headless-shell）打開 |
| `make_measured.mjs` | 三輪一致才產生片中用的數字 |
| `result.json` | 瀏覽器版本、條件與 9 輪紀錄 |

## 條件與結果

HeadlessChrome 149，macOS。圖片約 125 KB，網站回覆 `Cache-Control: max-age=10` 和 `ETag`。每種情形 3 輪，每輪都用全新的瀏覽器設定檔，結果都一樣。

| 情形 | 有沒有向網站要圖 | 網站回了什麼 | 看到的圖 |
| --- | --- | --- | --- |
| 第一次打開 | 1 次 | 200，125,434 位元組 | 舊圖 |
| 網站換圖後，期限內離開再打開 | 0 次 | 沒有 | 舊圖 |
| 網站換圖後，期限內按重新整理 | 0 次 | 沒有 | 舊圖 |
| 網站換圖後，期限內強制重新整理 | 1 次，沒帶 ETag | 200，125,436 位元組 | 新圖 |
| 網站換圖後，過期再打開 | 1 次，帶舊的 ETag | 200，125,436 位元組 | 新圖 |
| 圖沒換過，過期再打開 | 1 次，帶舊的 ETag | 304，158 位元組 | 原本那張 |

位元組數是網站送出的回應，包含標頭，在網站這端計算。

## 閱讀時請注意

- 網站和瀏覽器在同一台電腦上，所以沒有拿來比較快慢。
- 「重新整理」用瀏覽器的除錯介面觸發（`Page.reload`），「強制重新整理」是同一個指令加上 `ignoreCache`，不是真的按鍵盤。
- 只測了 Chrome。其他瀏覽器按重新整理時，可能會去問網站。
- 測試圖是雜訊加一塊純色，用那塊顏色判斷畫面上是哪一張。片中用插圖代替。
- 規格依據：RFC 9111 第 4.2 節（期限內可以直接用）、第 4.3 節（過期後帶 ETag 詢問，304 表示照用）。

## 重跑

需要 Node 22 以上，以及 Remotion 下載過的瀏覽器，約 15 秒。

```text
node docs/evidence/CacheShort/run_experiment.mjs
node docs/evidence/CacheShort/make_measured.mjs
```
