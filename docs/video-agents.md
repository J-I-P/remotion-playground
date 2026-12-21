# 影片 Issue 與代理協作

每集沿用一張 Issue，不另開發布單。先讀作者選定留言、Issue、製作 PR 與 docs/episodes.md。提案依核心問題查重，Project #8 可讀時也查庫存，無法讀取時列資料缺口。選題討論用 video-proposal，單集用 video。只選題時先等作者明確要求製作。

## 製作與修正

作者在原 Issue 新留言，例如 `@claude video-production 我選第 2 題，請開始製作`。使用這個明確指令時，進度工作會將 video-proposal 換為 video，保留其他標籤。製作中表示已收到製作指令，任務失敗時回報阻礙。自然語言仍可使用，但不靠關鍵字判斷是否更換標籤。若未轉換，先請作者在原 Issue 設為 video。

Claude 查詢已有分支和製作 PR，沿用同一張 Issue 和同一個 PR。製作 PR 說明必須各有一行下列格式，數字與 ID 改為實際值。禁止使用關閉 Issue 的關鍵字。一般維護 PR 不填這兩行。

```text
Refs #16
Video: TcpShort
```

在原 Issue 留下主題、選定留言、製作 PR 與驗證資料的連結。修正只更新原 PR，在 PR 逐項記錄修正與證據。推送新版由工作流程回填 SHA 和 PR 連結。保留草稿，勿自行合併或觸發其他代理。

## 初審與複審

以 PR head 查核，對照原 Issue 的範圍與作者決定。只在原授權管道交付報告，代理不直接修改 Issue、標籤、看板或影片。若在 GitHub PR 提交整集報告，結尾獨立一行寫 `Video-Review: revise 完整SHA`，換為實際 40 位小寫 SHA。有必修項目用 revise，僅有待驗證項目用 pending，沒有必修或待驗證用 pass。複審也要逐一對照舊編號。一般 code review 不加標記。

工作流程回填結論、版本和報告連結。待驗證和通過都留在待審核，等待作者決定。審核通過不自動合併。合併只移至影片庫存，不發布、不關閉 Issue、不清理預覽。
