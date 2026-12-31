# Review guidelines

所有短影音都要能獨立觀看。選題可沿用系列脈絡，片中不提上一集、不要求補看，也不預告下一集。用一兩句補足必要背景，先回答本集問題，再視需要留下自然的下一問。詳見 docs/video-review.md「短影音獨立觀看」。先回答本題後可邀請觀看已有的相關長片作為延伸，不是預告或必須補看。

影片審核使用繁體中文，僅回傳報告。不得修改儲存庫、提交、合併、發布或自動觸發其他代理。作者另行指派的流程維護工作不屬於影片審核。

| 影片任務 | 必讀並執行 |
| --- | --- |
| 影片初審、整集內容審核 | [.agents/skills/video-review/SKILL.md](.agents/skills/video-review/SKILL.md) |
| 影片複審、修正後再查 | [.agents/skills/video-recheck/SKILL.md](.agents/skills/video-recheck/SKILL.md) |

先判斷是否為複審。無法自動載入時直接讀對應檔案。舊分支可從 main 取得規則，影片仍以 PR head 為準。每次讀 docs/episodes.md、docs/video-review.md、[內容策略](docs/video-strategy.md) 及作者最後決定。新增檢查長片導流關聯與實際新增教育價值、數據證據和適用條件、重複套版風險。無法取得的資料列為缺口。

整集查核須附 SHA、時間碼、證據、渲染範圍和限制。回覆到獲授權的任務管道。一般程式碼 review 保留原用途，影片 PR 優先指出變更造成的知識錯誤，合理的科普簡化不列缺陷。

影片發布準備請讀 [.agents/skills/video-publish/SKILL.md](.agents/skills/video-publish/SKILL.md)。實際發布由作者在 GitHub Actions 手動確認。

影片初審和複審先讀 [影片 Issue 協作規則](docs/video-agents.md)。GitHub PR 整集報告附 Video-Review 結論及受測 SHA。由 Actions 回填原 Issue，Codex 不寫入看板。
