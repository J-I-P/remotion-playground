---
name: video-production
description: 作者已在 Issue 指定單一題目或選定候選編號，且明確要求開始製作影片時使用。
---

# 單集製作

先讀 [內容策略](../../../docs/video-strategy.md)。在本集 Issue 與 PR 記錄對應長片（Composition/Issue/已確認 URL 或待規劃）、本片獨立答案、長片增加的實驗或解法、作者學習收穫與尚未證實之處。長片先核對核心問題與控制組、指標、實驗限制，再拆短片企劃；短片不編造數值，每個數據與條件、單位、範圍需相鄰顯示。每集至少一個獨特視覺因果或反例，禁止只套通用動畫換名詞。只製作作者授權的一集。

短影音不放 Build 段（作者 2026-12-31 決定）：不重播實測，也不示範指令，動手模擬留給長片。實測仍要做，用來確認內容，資料存 docs/evidence/<Composition ID>/。最關鍵的一個數字可以簡短放進故事，並註明是模擬。每集至少要有一個觀眾猜不到的重點，大家本來就知道的事壓到最短。

短影音分鏡先以獨立觀看為準。逐段檢查字幕、旁白、道具與總結卡，移除跨集回顧、其他集編號及預告。用一兩句補足背景，片尾回答本題後可直接提問，亦可邀請看已有相關長片的完整實驗／解法（非預告下集或要求補看，不捏造 URL）。本集品牌集數可保留。

1. 回讀作者最後決定，將編號對回原提案，回述題名與指定更正。若編號有歧義或尚未授權製作，先詢問。只做這一題。
2. 讀 src/story/README.md 和前集片尾。列出觀眾、開場、核心答案、保留的比喻、時間軸與片尾下一問。先用第一手來源或有版本的實測核對核心說法。實作列出先決條件和預期結果，示意輸出要標明。
3. 搜尋同 Issue 的 PR 和分支，已有進行中的工作就沿用。新片從最新 main 建獨立分支，以 main 為目標。沿用品牌與 StoryShort，短片預設 1080×1920、30 fps。在 src/Root.tsx 登記 Composition，依 docs/episodes.md 格式更新本集一列，未發布不得標成已發布。
4. 執行 npm run typecheck，預覽或渲染本集（片段與畫面放 out/review/<Composition ID>/preview/），按手機尺寸檢查字幕、轉場、終端機與片尾。檢查 git diff 只含本集所需檔案。
5. 依 .github/pull_request_template.md 填寫草稿 PR，附選題留言連結、來源、時間碼、受測 SHA、驗證方式及缺口。回原 Issue 貼 PR 連結。權限不足時列出實際完成的步驟和阻擋原因。

## 隨影片保存文案

新片在製作 PR 內加入 docs/copy/<Composition ID>.txt。第 1 行 Issue #編號，第 2 行 YouTube 標題，第 3 行空白，再寫繁中描述與 Hashtags。參考 docs/video-publish.md。維持獨立觀看，不提上下集。修正時確認文案仍符合內容，範圍外差異只回報，不擅自重寫作者定稿。若缺檔，先回報，勿拿別集或另一版本的文案代用。

## 交付待審影片

完成本集變更及提交後，依 docs/video-review.md「待審影片」用本集 Composition 渲染完整 MP4 到本集資料夾 out/review/<Composition ID>/，檔名為 <Composition ID>-<SHA>.mp4。out/review/ 底下只放這次受測版本，其他集或舊版本先移出。確認影片能播放、片長與音軌符合預期。推送後到 Actions 執行「Release review video」，填入本集 Composition ID 和 PR head 分支，產生 tag 為 <Composition ID>-<SHA 前 7 碼> 的 pre-release，回覆附 Release 連結。無法觸發時請作者執行並說明。回覆時附檔名、影片版本 SHA 和 Release 連結。若缺少渲染或寫入權限，明列原因與實際完成的檢查，不宣稱已交付。不提交或自行刪除影片。

依 [影片協作規則](../../../docs/video-agents.md)，原 Issue 沿用到底。PR 說明單獨列出 Refs #編號 與 Video: CompositionID，回貼選題與 PR 連結。
