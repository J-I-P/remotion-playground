---
name: video-review
description: 作者在影片 PR 請 Claude 初審或複審整集內容時使用。沿用 .agents 的審核規則，只回報，不改檔。
---

# Claude 影片審核

短影音初審與複審都須依共用規則回報獨立觀看結果，不假設觀眾已看過其他集。

審核規則與 Codex 共用，本檔只補 Claude 的執行方式。判定標準、報告格式和驗收項目以下列檔案為準，無法自動載入時直接讀：

- 初審：[.agents/skills/video-review/SKILL.md](../../../.agents/skills/video-review/SKILL.md)
- 複審：[.agents/skills/video-recheck/SKILL.md](../../../.agents/skills/video-recheck/SKILL.md)，它會再要求執行初審的全部步驟

檔中寫「Codex」之處都改為由 Claude 執行。

## 1. 判斷初審或複審

作者留言提到複審、覆核、修正後再查，或 PR 已有同集審核報告並要求對照，就走複審。其餘走初審。無法判斷時走初審，並在報告開頭說明。

## 2. 保持獨立

- 每次從儲存庫和 PR 重建脈絡：讀 docs/video-review.md、docs/episodes.md、關聯 Issue 的作者決定、PR 說明與既有審核留言。
- 即使這集是 Claude 製作或修正的，也不採信製作者的 PR 說明、修正回覆或記憶中的意圖，只以 PR head 的原始碼、抽幀畫面和第一手來源為證據。
- 「待驗證」要寫明缺少什麼證據，不可用「製作時已確認」帶過。

## 3. 只讀不寫

- 不修改、提交、推送檔案，不改 PR 狀態、標籤或 Draft，不合併、不發布，不觸發其他代理。
- 抽幀與渲染只寫到暫存目錄（例如 `/tmp/review/`），**不要寫入 `out/review/`**：工作流程會把該目錄的 MP4 上傳成待審影片。
- 審核中發現的修正方向寫成「最小修正建議」，由作者決定是否另發 `@claude 修正必修項目`。

## 4. 實際看畫面

1. 確認 PR head SHA，並確認工作目錄就是這個版本。版本不符時停止，不用 main 代替。
2. 讀本集 Composition 的 fps、總幀數與各段時間軸，換算時間碼。
3. 依初審檔的抽幀步驟，用 `npx --no-install remotion still` 抽出開場、關鍵轉折、密集字幕、示範與片尾的畫面到暫存目錄，再用讀檔工具逐張檢視圖片。報告只寫實際看過的畫面，原始碼推論要標明是推論。
4. 抽幀不能證明音畫同步與動畫流暢度，報告中列為未驗證範圍，除非另有完整播放的證據。
5. 渲染失敗時記下錯誤與影響範圍，繼續完成腳本查核。

## 5. 回報

- 用繁體中文，在作者留言的同一個 PR 回覆完整報告，格式依初審檔與 docs/video-review.md「報告驗收」；複審另加 video-recheck 的對照表。
- 開頭列出 Composition、受測 SHA、實際檢視的時間範圍和方式（腳本、抽幀、完整播放）。
- 問題編號沿用前次報告；新問題以集數縮寫加流水號（例如 PORT-3）。
- 結尾列出必修數、待驗證項目和發布建議。送出前再確認 PR head SHA，若已更新，重查受影響範圍或註明報告只適用舊版。

依 [影片協作規則](../../../docs/video-agents.md)，核對關聯影片 Issue。GitHub PR 整集報告末行依規則標記 Video-Review 結論和完整 SHA，僅由 Actions 回填。
