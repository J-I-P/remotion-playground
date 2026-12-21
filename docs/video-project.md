# YPinLab Video Production

每集沿用一張 Issue。請 Claude 提案時使用選題範本，選定後把 `video-proposal` 換成 `video`，補上[影片資料](../.github/ISSUE_TEMPLATE/video.md)。已有題目可直接用新影片範本。將 Issue 加到 Project，製作 PR 用 `Refs #編號`，避免用 Closes。流程維護 PR 不加入看板。

## 初始化

以 J-I-P 本人的 GitHub CLI 在 repo 根目錄執行。需要 Python 3.10+、GitHub CLI 及個人 Projects 寫入權限。第二行只在缺少權限時需要。

```powershell
gh auth status
gh auth refresh -h github.com -s project
py -3 scripts/setup-video-project.py
```

若設定中斷，使用 `py -3 scripts/setup-video-project.py --resume 8`，將 8 換成網址末尾的 Project 編號。此模式不建立新看板。

工具建立並關聯個人 Project，輸出網址，保留預設視圖。重跑沿用同名且只關聯本 repo 的看板，不刪卡片。只在空看板上調整預設 Status。若已有自訂欄位或篩選衝突會停止，請檢查後再執行。

| 視圖 | 用法 |
| --- | --- |
| 製作看板 | 依 Status 分欄，拖曳卡片更新進度 |
| 影片庫存 | 篩選已完成且尚未準備發布的影片 |
| 發布排程 | 在 Roadmap 日期設定選「預計發布日」，依台灣時間填寫 |
| 主題資料庫 | 顯示系列、Composition、製作 PR、預覽及各平台狀態 |
| 發布異常 | 先查平台紀錄，避免重傳 |

手動更新進度。待選題 → 待製作 → 製作中 → 待審核 → 影片庫存 → 準備發布 → 待確認 → 已排程（選用）→ 已發布。審核未過移到待修正，修正後再審。上傳出錯移到發布異常。私人上傳只在 YouTube 欄標私人測試。

## Labels 與目前限制

- Issue 的 `prepare-publish` 表示希望準備文案，`publish-ready` 表示待作者確認，`youtube-published` 表示已公開，`publish-failed` 表示需查核。此階段只記錄狀態，尚無自動同步、排程或發布指令。
- PR 繼續使用 `ready-for-review` 與 `approved`。所有指定平台都完成後才在對應 PR 加 `published`，會清除該 PR 的預覽 artifact。完成後回填平台連結並關閉影片 Issue。
- 合併 PR、移動看板卡片都不會發布。實際上傳仍使用[手動確認流程](video-publish.md)。公開 Issue 勿填入密鑰。
