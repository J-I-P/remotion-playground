<!-- 單集影片請填下列項目。其他 PR 可刪除此範本。 -->
<!-- 影片 PR 請將下面兩行換成實際編號與 ID，維護 PR 刪除這兩行。 -->
Refs #編號
Video: <CompositionID>

## 本集
關聯 Issue（Refs #編號，合併後保留影片 Issue）、Composition、片長、觀眾應帶走的結論

## 跨集脈絡
作者選定留言連結及摘要、指定比喻與範圍。跨集關係僅供企劃與查核。列出本集開場、必要背景、核心答案和可選的片尾問題。確認首次觀看者能獨立理解，成片無跨集指引。

## 長片與短片關聯／新增教育價值
- 對應長片 Composition 或 Issue（如尚未規劃／不適用，如實記錄）；長片增量價值與已確認 URL（若有）。
- 本集獨有的觀念、可視化反例／因果或觀眾的新收穫；參考來源及實測與推估差異。
- 短片先回答本題，相關長片邀請僅供延伸；Related video 交作者在 YouTube Studio 手動設定。詳見 docs/video-strategy.md。

## 內容查證
| 時間碼 | 字幕與畫面傳達的主張 | 來源連結或實測條件 | 合理簡化與待確認事項 |
| --- | --- | --- | --- |
| | | | |

## 驗證紀錄
- 受測 commit、型別檢查結果
- 待審 MP4 檔名、對應 SHA 與 Actions 執行連結（未產生請註明原因）
- 預覽或渲染範圍、畫面與聲音檢查、暫存證據位置及有效期限
- 未驗證部分與原因

## 複審
逐項填寫問題編號、修正時間碼與驗證結果。由作者留言啟動審核，見 docs/video-review.md。

<!-- 作者在 PR 對話另發一則新留言，每次選一項。影片索引見 docs/episodes.md。
@codex 影片初審，使用 $video-review，依 AGENTS.md 查核最新 PR 整集並抽幀，回報時間碼與證據，不改檔。
@claude 修正必修項目，沿用本 PR，逐項附驗證結果。
@codex 影片複審，使用 $video-recheck，依 AGENTS.md 對照前次報告與最新提交，抽幀並逐項回報，不改檔。
@claude 影片初審，依 .claude/skills/video-review 查核最新 PR 整集並抽幀，回報時間碼與證據，不改檔。
@claude 影片複審，依 .claude/skills/video-review 對照前次報告與最新提交，抽幀並逐項回報，不改檔。
-->

<!-- 作者在 Labels 手動切換 ready-for-review → approved → published。確認已上傳社群並備份後才加 published，會清除此 PR 所有待審 MP4 附件。 -->
