---
name: video-publish
description: 為 YouTube、Instagram Reels、Threads 準備影片發布資料，交由作者在 GitHub Actions 手動確認。
---

只準備與核對，不執行發布、觸發 workflow、讀取憑證、修改影片或標記 published。作者手動操作 Publish video。
1. 確認本集 Composition、作者認可的完整 SHA、目標平台與帳號。從 Releases 核對 <ID>-<前七碼> 中的 <ID>-<完整SHA>.mp4 與審核版本相同。不要自選最新版。只有 artifact 或版本不符時列缺口，請作者先用 Release review video 產出指定版本。
2. 讀 docs/episodes.md、作者決定、影片內容及審核結論。未驗證的說法不補寫。依選定平台產出可直接貼入的繁體中文純文字，一支影片能獨立理解，不提上下集。
3. YouTube 給標題（100 字內）、說明及可見性建議，提醒作者確認兒童內容設定。Instagram Reels 用第一句勾起好奇，附精簡說明及相關標籤（共 2200 字內）。Threads 給獨立短文和自然問題（500 字內）。不要擅自假定公開範圍。
4. 每個平台列出 release_tag、platform、title、caption、帳號和待確認事項。請作者在 main 手動執行 Publish video，先 preview，核對後再 publish。指引見 docs/video-publish.md。不要要求在對話或 GitHub 留言貼金鑰。
5. 只有平台回傳的影片或貼文 ID 才能作為已接受證據。查核已發布項目，避免重送。若失敗或未知，先查平台後台。所有指定平台都確認完成後才能提醒作者自行標記 published。

依 [內容策略](../../../docs/video-strategy.md)，YouTube Shorts 另列對應長片 Composition／Issue、已驗證長片 URL 或 ID、延伸價值及 Related video（待設定／已核對／無目標）。作者在 YouTube Studio 手動指定，沒有可用長片則標待辦，不捏造連結或把留言/說明中的 URL 當可點擊導流，不聲稱 workflow 已自動設定。僅準備清單，不代作者設定或發布。

沿用原影片 Issue，庫存或 approved 不代表發布授權，不另開發布 Issue。

YouTube 優先讀取指定 Release 的文案草稿，核對同版 docs/copy/<Composition ID>.txt。若作者只要求沿用，標題和描述可一起留空，由 Publish video 自動讀取。若要求改寫，回覆完整標題與描述供預覽，不修改既有 Release。
