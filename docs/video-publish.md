# 手動上傳短影音

每次在 GitHub Actions 選一支已審核的 MP4 與一個平台。影片取自本公開儲存庫的 Release，任何人都可下載，包括 pre-release。YouTube 的 private 只限制 YouTube 端。未公開素材不適用此流程。Actions 輸入、執行紀錄和 Summary 也可公開讀取，請勿填入憑證或私人資料。

## 先設定 YouTube

1. 在 [Google Cloud](https://console.cloud.google.com/apis/library/youtube.googleapis.com) 選擇或建立專案，啟用 YouTube Data API v3。在 [Google Auth Platform](https://console.cloud.google.com/auth/overview) 設定 Branding、Audience 和 Data Access，加入 `https://www.googleapis.com/auth/youtube.upload` 與 `https://www.googleapis.com/auth/youtube.readonly`。External 測試模式要加入自己的 Google 帳號為測試使用者，這類 refresh token 通常七天失效，屆時需重新授權。
2. 到 [Clients](https://console.cloud.google.com/auth/clients) 建立 Desktop app，下載 JSON 到 repo 外。保存在自己電腦，不要上傳或貼進 Issue。先在本機安裝 Python 3.10+ 及 [GitHub CLI](https://cli.github.com/)，使用可管理此 repo 的帳號登入。從含此工具的分支根目錄執行下列指令，替換 JSON 路徑。範例使用 macOS / Linux。

```bash
gh auth login
python3 -m venv ~/.venvs/ypinlab-yt
~/.venvs/ypinlab-yt/bin/python -m pip install 'google-auth-oauthlib>=1.2,<2'
~/.venvs/ypinlab-yt/bin/python scripts/setup-youtube.py ~/Downloads/client_secret_你的檔名.json
```

3. 工具會詢問是否建立 social-youtube，確認該環境只允許 main 分支，接著在本機瀏覽器要求 Google 授權。請選對品牌頻道，對照 [YouTube 頻道 ID](https://www.youtube.com/account_advanced) 後在終端機輸入 ID。工具透過 gh 設定下表的三個 Secrets 與 ACCOUNT_ID。若已存在會覆寫，途中失敗請完整重跑。請勿在 PR 的雲端 runner 執行此工具。
4. 工作流程合併到 main 後，依下方步驟選 youtube、private、實際兒童內容設定及 preview。成功代表 OAuth、頻道與 Release 資料核對通過。首次測試建議維持 private，再手動輸入確認碼並選 publish。這會真的上傳一支私人影片，已關閉訂閱通知。成功後同一 tag 不重傳，改用 Studio 調整可見性。
5. Action 會先記錄影片連結，再等候約 7.5 分鐘確認處理狀態及可見性。如果失敗、逾時或沒有收到回應，先到 Studio 檢查是否已有影片，避免重傳。私人試傳不代表已公開發布，不要標記 published。

## 一次性帳號設定

到 Settings → Environments 建立需要的平台環境。Deployment branches 限制為 main，建議啟用 Required reviewers。每個環境都要新增 Environment variable `ACCOUNT_ID`，並在同一環境的 Environment secrets 填入下列金鑰。不要使用同名的全庫金鑰，以免不同平台共用憑證。YouTube 預覽會驗證 OAuth，需先設定憑證。Meta 預覽只需變數。

| Environment | ACCOUNT_ID | Environment secrets |
| --- | --- | --- |
| social-youtube | YouTube 頻道 ID（UC 開頭） | CLIENT_ID、CLIENT_SECRET、REFRESH_TOKEN |
| social-instagram | Instagram Login 的 me?fields=id 回傳 ID | ACCESS_TOKEN |
| social-threads | Threads 的 me?fields=id 回傳 ID | ACCESS_TOKEN |

- [YouTube](https://developers.google.com/youtube/v3/guides/uploading_a_video) 需要在 Google Cloud 啟用 YouTube Data API v3，使用同一 OAuth 用戶端授權目標頻道，要求離線存取及 youtube.upload、youtube.readonly 範圍，取得 refresh token。未通過稽核的 API 專案可能只允許私人影片。Shorts 由 YouTube 判定。
- [Instagram](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/) 使用 Instagram Login 的專業帳號和 instagram_business_basic、instagram_business_content_publish 權限。此流程使用 graph.instagram.com v24.0。
- [Threads](https://developers.facebook.com/docs/threads/posts/) 使用 Threads 的使用者授權與 threads_basic、threads_content_publish 權限。兩個 Meta 平台要分別授權，token 到期前自行更新。Meta 需要能從 GitHub 下載影片，程式會傳送當次下載的暫時網址。

## 每次發布

1. 核對已審核的 Composition、完整 SHA 與檔案。若只有 Actions artifact，先用 Release review video 指定該 SHA 渲染並驗收 Release。僅接受一個 MP4，檔名須為 `<ID>-<完整 SHA>.mp4`。
2. 可在 Issue 或未關閉的 PR 留言 `@claude video-publish 請為 DnsShort 的指定版本準備 YouTube、Instagram 和 Threads 文案`，並附版本。已合併的影片用 Issue。此指令只做準備。
3. Actions → Publish video → Run workflow，選 main，填入 Release tag、平台與 caption。只有 YouTube 填 title、visibility 及 audience，general 表示非兒童專屬，made-for-kids 表示兒童專屬。Meta 依平台帳號設定發布，可能立即公開。
4. 以 preview 執行，從 Summary 開啟 MP4 核對影片、帳號、文案與設定。YouTube 預覽會核對授權頻道，未上傳影片。Meta 預覽不驗證 token。確認後以相同內容再次 Run workflow，mode 選 publish 並填入 Summary 的 PUBLISH- 開頭確認碼。這個碼用來比對輸入，授權由 GitHub 權限及環境保護控制。
5. 確認 Summary 的影片連結或貼文 ID，並至平台查看處理結果與可見性。換平台時重做步驟 3–5。所有指定平台確認後，再手動標記 PR 為 published。既有清理只處理對應預覽 artifact，保留 Release。

同一平台與 tag 序列執行，會查詢留存的成功紀錄並拒絕重複發布。不涵蓋手動上傳、已刪除紀錄或平台已接受但工作中斷。失敗時先檢查平台後台，不要直接重試。若 YouTube 已上傳為 private，直接到 Studio 調整可見性。Actions 不會自動刪除已發布貼文。

## Shorts 導向長片（手動設定）

依 [內容策略](video-strategy.md)，發布 Shorts 前在原 Issue 核對目標長片 Composition/Issue/已確認 URL 或 ID，優先讓長片先可觀看；若尚無，先記錄待設定，不承諾連結。發布後由作者在 YouTube Studio → 內容 → 選該 Short → 相關影片（Related video）選擇對應長片，儲存並於 Shorts 播放器核對頻道名稱下方的可點擊連結；需要頻道進階功能。[YouTube 官方操作](https://support.google.com/youtube/answer/14075157)。短片說明／留言 URL 不可點擊，不拿來取代相關影片功能。此設定不由既有 Publish video workflow 自動執行；未確認不標完成。將目標長片與實際設定狀態記回原 Issue。

## 建立 Release 時一併保存 YouTube 文案

每集用一個純文字檔 `docs/copy/<Composition ID>.txt`，與影片一起審閱及提交。範例見 [DNS](copy/DnsShort.txt)。第一行指定影片 Issue，第二行是標題，空一行後開始寫完整描述，包含換行與 Hashtags。

```text
Issue #40
輸入網址後，電腦怎麼找到網站？｜DNS

你記得網站名稱，電腦怎麼查到 IP 位址？

#YPinLab #Shorts #DNS
```

- Issue 必須有 video 標籤。內文獨立一行填 `Composition ID: DnsShort`，或使用已記錄相同 ID 的製作 PR 進度。文案須符合 YouTube 標題與描述限制，請勿放入尖括號、三個連續反引號或機密。
- 在 main 執行 Release review video，仍填 Composition 和版本。工作讀取該 commit 的文案，先建草稿並附加 MP4，完成後公開 pre-release，再於原 Issue 留下連結。公開儲存庫的文案與影片均可公開讀取。建立 Git tag 本身不會觸發此工作。
- 若指定的舊 commit 尚無文案檔，請先在含影片的分支補上文案，改選新的 commit。既有 Release 不會被回寫。若上傳中斷，先到 Releases 檢查未完成的草稿。同版本重跑保留現有檔案，內容衝突時停止。
- Publish video 選 youtube，title 與 caption 同時留空即可沿用 Release 的文案區塊。預覽與正式送出使用相同輸入，修改文案後需重新取得確認碼。舊 Release 或想覆寫時，兩欄都填。Instagram 與 Threads 仍手填貼文。建立 Release 不會上傳社群。
