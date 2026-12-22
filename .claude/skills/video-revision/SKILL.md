---
name: video-revision
description: 作者在影片 PR 要求修正審核發現、處理必修或補驗證證據時使用。
---

# 原 PR 修正

短影音修正後重查獨立觀看。修正跨集依賴時，連同指定範圍內的字幕、旁白和角落集數引用一併檢查，保留必要背景。範圍外的問題只回報。

1. 核對 PR 編號、head 分支及最新 SHA。讀作者指定的報告，否則找最近一次審核留言、PR 說明或 docs/reviews/ 下的同集報告。找不到或範圍衝突就先詢問。
2. 回列待處理編號。「修正必修項目」只改必修，明確要求時才納入建議。待驗證項目先補證據，保留合理簡化。作者另有具體指示時以該指示為準。
3. 在原 PR head 做最小修改，同步檢查字幕、動畫、道具和示範輸出。勿改其他集、覆寫別人的提交、另開 PR 或改變 Draft 狀態。
4. 執行 npm run typecheck，在 out/review/<Composition ID>/preview/ 重渲染問題時間點及其前後畫面，檢查手機可讀性。確認遠端沒有未整合的新提交後推回原分支。
5. 原 PR 逐項回覆「問題編號｜原時間碼與新時間碼｜變更｜驗證證據｜未完成原因」，附最新 SHA。未驗證的項目不得宣稱已通過。

## 隨影片保存文案

新片在製作 PR 內加入 docs/copy/<Composition ID>.txt。第 1 行 Issue #編號，第 2 行 YouTube 標題，第 3 行空白，再寫繁中描述與 Hashtags。參考 docs/video-publish.md。維持獨立觀看，不提上下集。修正時確認文案仍符合內容，範圍外差異只回報，不擅自重寫作者定稿。若缺檔，先回報，勿拿別集或另一版本的文案代用。

## 交付待審影片

完成本集變更及提交後，依 docs/video-review.md「待審影片」用本集 Composition 渲染完整 MP4 到本集資料夾 out/review/<Composition ID>/，檔名為 <Composition ID>-<SHA>.mp4。out/review/ 底下只放這次受測版本，其他集或舊版本先移出。確認影片能播放、片長與音軌符合預期。推送後到 Actions 執行「Release review video」，填入本集 Composition ID 和 PR head 分支，產生 tag 為 <Composition ID>-<SHA 前 7 碼> 的 pre-release，回覆附 Release 連結。無法觸發時請作者執行並說明。回覆時附檔名、影片版本 SHA 和 Release 連結。若缺少渲染或寫入權限，明列原因與實際完成的檢查，不宣稱已交付。不提交或自行刪除影片。

依 [影片協作規則](../../../docs/video-agents.md)，先核對 Refs 與 Video 對應同集，只推回原 PR，報告附修正證據與最新 SHA。
