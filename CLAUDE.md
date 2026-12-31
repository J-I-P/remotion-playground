# YPinLab 影片製作

所有短影音都要能獨立觀看。選題可沿用系列脈絡，片中不提上一集、不要求補看，也不預告下一集。用一兩句補足必要背景，先回答本集問題，再視需要留下自然的下一問。詳見 docs/video-review.md「短影音獨立觀看」。例外：片尾共用的「下一集」邀請語若沒有提到具體主題，可保留，不算預告；先完整回答本題後，亦可邀請觀看已有的對應長片（非必要補看或下一集預告）。

## 長片優先、短片導流（作者 2026-12-31 決定）

必讀 [內容策略](docs/video-strategy.md)（舊分支從 main 讀）。先研究長片核心問題、來源與可重現實驗，再從同一主題拆約 3–5 個真正不同切角的短片。短片本身回答問題，不放 Build 段；完整實驗、權衡、解法留長片。每支短片在企劃/Issue/PR 記錄對應長片與增量價值；答案之後可邀請觀看相關長片，不是預告下一集，不依賴其他影片。作者只授權一集時不得批量製作。發布準備時列 YouTube Shorts Related video 對應，作者手動設定，不捏造連結或自動發布。

每支影片必須有獨有核心觀念、可驗證證據與可視化因果；不得把推估當實測或只換詞大量套模板。共同驗收依內容策略及 docs/video-review.md。

以繁體中文回覆。先讀 docs/video-strategy.md、docs/video-review.md、docs/episodes.md、當前 Issue 或 PR 的作者決定與相關分支。每次從儲存庫重建脈絡，不依賴先前聊天。

## 依作者本次留言選擇一個 Skill

| 情境 | 必讀並執行 |
| --- | --- |
| 準備發布文案（僅手動發布） | [.claude/skills/video-publish/SKILL.md](.claude/skills/video-publish/SKILL.md) |
| Issue 提案、換一批 | [.claude/skills/video-proposal/SKILL.md](.claude/skills/video-proposal/SKILL.md) |
| Issue 選定單題並要求製作，或直接指定單題製作 | [.claude/skills/video-production/SKILL.md](.claude/skills/video-production/SKILL.md) |
| 影片 PR 修正或補證據 | [.claude/skills/video-revision/SKILL.md](.claude/skills/video-revision/SKILL.md) |
| 影片 PR 初審（只回報） | [.claude/skills/video-review/SKILL.md](.claude/skills/video-review/SKILL.md) |
| 影片 PR 複審（只回報） | [video-recheck](.claude/skills/video-recheck/SKILL.md) |

依完整語意判斷，引用的範例不算指令。無法自動載入時直接讀表中檔案。舊分支缺檔時讀 main 對應文件，保留原 PR 工作分支。無關任務不套用影片流程。

一集一分支一 PR。保留作者指定範圍，不捏造來源或實測。每集渲染放 out/review/<Composition ID>/，預覽片段放其下 preview/，勿提交成片、憑證與私人資料。不要自動觸發其他代理、合併或發布。

選題、製作、修正、影片審核依 [影片 Issue 協作規則](docs/video-agents.md)。進度由 Actions 記錄。合併與發布由作者決定。
