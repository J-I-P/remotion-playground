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

製作與 YouTube 發布階段依下方事件更新，其餘階段手動管理。待選題 → 待製作 → 製作中 → 待審核 → 影片庫存 → 準備發布 → 待確認 → 已排程（選用）→ 已發布。審核未過移到待修正，修正後再審。上傳出錯移到發布異常。私人上傳只在 YouTube 欄標私人測試。

## Labels 與目前限制

- Issue 的 `prepare-publish` 表示希望準備文案，`publish-ready` 表示待作者確認，`youtube-published` 表示已公開，`publish-failed` 表示需查核。標籤本身不觸發上傳。
- PR 繼續使用 `ready-for-review` 與 `approved`。所有指定平台都完成後才在對應 PR 加 `published`，會清除該 PR 的預覽 artifact。完成後回填平台連結並關閉影片 Issue。
- 合併 PR、移動看板卡片都不會發布。實際上傳仍使用[手動確認流程](video-publish.md)。公開 Issue 勿填入密鑰。

## Video progress 工作流程

依[影片協作規則](video-agents.md)使用。此工作只讀 main 的程式，沒有影片渲染、發文、清理、合併或代理觸發權責。每筆進度在原 Issue 留下紀錄。只認 J-I-P、claude[bot] 與審核用 chatgpt-codex-connector[bot]，製作指令須由 J-I-P 本人發出。

| 事件 | Status |
| --- | --- |
| 作者建立或標記 video-proposal / video Issue | 待選題 / 待製作 |
| 作者在該 Issue 留下明確 video-production 指令 | 製作中 |
| 同庫 main 目標的影片 PR 建立、補齊關聯或推送新版 | 待審核 |
| PR 一般留言或正式 review 含目前 SHA 的整集報告 | revise 進待修正，pending / pass 留待審核 |
| 合併已關聯製作 PR | 影片庫存 |

未合併關閉、一般維護、舊 SHA、未標記的 review 及進入發布階段的 Issue 不推進。已綁定不同製作 PR 或 ID 時報錯，人工核對。不自動搬移舊片。GitHub 不會因 GITHUB_TOKEN 寫入事件再次啟動此流程，進度事件需來自本人或支援的 App。聊天內審核不會自動傳送到 GitHub。

### 啟用個人 Project #8

缺少憑證仍會更新 Issue，工作紀錄會提示未同步。GitHub 內建 token 無法寫入個人看板。由 J-I-P 在 repo Settings → Secrets and variables → Actions 設定 `VIDEO_PROJECT_TOKEN`，使用有期限、能寫入個人 Projects 與讀取本公開 repo 的憑證（例如 classic PAT 的 project scope）。此權限可能涵蓋帳號其他看板，請限縮期限並保護 main，勿貼到聊天或 Issue。程式只更新指定標題的 #8，將 Issue 加入並同步 Status、製作 PR、Composition。API 失敗時先檢查權限及欄位，再重跑最新事件。不要重跑過期的工作。

## Publish progress 工作流程

獨立讀取 main 的手動工作結果，核對 Release 的 MP4、版本與原影片 Issue 最新的 Release 機器人留言。使用同一個 VIDEO_PROJECT_TOKEN 同步 Project #8。以最新進度留言與看板為準，Issue 內文保留歷史紀錄。

| 事件 | Status | Issue 標籤 | YouTube |
|---|---|---|---|
| 建立影片 Release | 準備發布 | prepare-publish | 待發布 |
| YouTube Preview 通過 | 待確認 | publish-ready | 待發布 |
| 公開上傳且處理與可見性核對成功 | 已發布 | youtube-published | 已發布 |
| 私人或不公開上傳成功 | 保留 | 保留 | 私人測試 |
| YouTube 送出步驟失敗 | 發布異常 | publish-failed | 異常 |

預覽失敗、確認碼錯誤與重複上傳攔截不代表送出失敗。若上傳中斷，先查 YouTube Studio。手動變更可見性仍需人工同步。舊版沒有對應 Issue 留言的 Release、其他社群與重新執行的來源工作不自動同步。

同步失敗時，從 main 執行 Publish progress，填入原始工作網址末尾的 run_id。這只重試進度同步，請勿重跑上傳。首次合併時由 .github/preview-backfill.txt 指定 #39 已成功的預覽工作，只補登仍有 publish-ready 且版本相符的影片。此流程不會關閉 Issue 或清理 PR 檔案。
