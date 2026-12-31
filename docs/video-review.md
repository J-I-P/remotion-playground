# 在 GitHub 製作並審核一支影片

一集一張 Issue、一個分支、一個 PR。作者在每一步另發一則留言，避免機器人互相觸發。範本與指引合併到預設分支後使用。

## 短影音獨立觀看

假設這是觀眾第一次遇見小點。選題時仍查歷史主題，沿用角色、場景與比喻。Issue、PR 與索引可記錄跨集關係，成片只呈現理解本題所需的背景。

- 開場直接提出生活情境或問題，用一兩句介紹必要名詞。例：「IP 找到電腦，Port 找到程式。怎麼知道對方準備好了？」
- 字幕、旁白、畫面標籤與總結卡不說「上一集」「上次提到」「還記得上回嗎」，也不靠「見 EP01」代替解釋。本集品牌編號可以保留。
- 短影音不放 Build 段，不重播實測，也不示範指令，動手模擬留給長片。放進故事的實測數字要註明是模擬。
- 每集至少要有一個觀眾猜不到的重點。
- 片尾先交代本題答案，可問「如果資料在路上弄丟了，怎麼辦？」避免「下一集再告訴你」。作者 2026-12-31 新方向：先完整回答後，可邀請觀看實際相關的長片，說明長片有哪些完整實驗、比較或解法；非上集補看或下集預告，不為引流扣住核心答案。
- 例外（作者決定）：片尾共用元件的通用邀請語（例：「歡迎留言，下一集一起把它弄懂」）沒有提到具體主題，可保留，審核不列必修。一旦寫出下一集的具體內容或要求補看，仍視為預告。
- 初審與複審都要檢查獨立觀看。首次觀看者能否說出本題、必要背景與答案？即使是首集也要檢查。引用其他集或缺少必要前提時，附時間碼與可直接替換的文字。

## 長片導流與原創價值

依 [內容策略](video-strategy.md) 作為第七項影片審核。判斷每個明確數字是否能對應可核對數值、單位、分母與同畫面或相鄰可讀條件（實測、模擬、推估要區分），以及單一因素的因果是否有實驗支持。核對核心問題、獨特視覺動作、至少一個新增觀念、短片是否獨立回答、長片延伸價值及對應 ID／狀態。僅品牌角色、配色、共同元件或合理科普簡化不算 AI slop；大量換詞重複、數據冒充實測、重要限制隱藏、故意用懸念扣住答案列必修。待確認的長片關聯或新版成片標待驗證，沒有關聯規劃的作者指定單片如實記錄，不擅加製作範圍。用實際畫面或台詞與已做影片比對說明，不以抽象風格評價取代證據。未完整播放時不宣稱音畫同步或節奏驗收通過。

## 跨次工作如何接續

每次觸發都視為新工作。共通規則放在 CLAUDE.md 和 AGENTS.md，單集決定留在 Issue，製作時將選定留言連結、必要背景和保留的簡化抄入 PR。複審時附上前次意見連結及最新 commit。無法讀取的外部對話不可當作依據。

以 EP01 HTTPS 和 EP02 DNS 為例，小點知道如何保護信件，也查到了商店的 IP。接下來可以問「同一個地址有很多服務，信要交給誰？」用大樓服務窗口介紹連接埠，片尾再問「找對窗口後，怎麼知道對方準備好接收？」這是示範，實際選題前重新核對最新進度。

## 首次啟用

1. 依 [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions) 確認 GitHub App 有此 repo 的權限。採 Action 時可在本機 Claude Code 使用 `/install-github-app` 完成設定，審查工作流程、授權與費用後再啟用。密鑰只放受保護的 GitHub Secrets。限制可信任成員觸發，不在有密鑰的工作中執行未受信任的外部 PR。
2. 依 [Codex GitHub 整合](https://developers.openai.com/codex/integrations/github/) 確認帳號已連接儲存庫並設定可執行雲端任務的環境。確認能取得 PR 版本及 Remotion 渲染依賴。
3. 用第一支新片試跑下列步驟，將 PR、機器人回覆及受測 commit 連回 #9。文件本身不會安裝或啟用服務。

## ① 選一種方式開始

### 還沒有題目

用「請 Claude 提案」範本開 Issue，偏好可留白，另發留言：

```
@claude 請先摘要前集片尾，沿著同一個未解問題規劃下一集，依 CLAUDE.md 提出 3 個題目並推薦一個，等我選定再做。
```

不滿意可留言 `@claude 請換一批題目，繼續編號。` 選好後在原 Issue 留言，例如：

```
@claude video-production 我選第 2 題，請補齊單集企劃並開始製作，只開這一集的草稿 PR。
```

原 Issue 即為該集的製作紀錄。要做其他候選題時，另開單集 Issue 引用原提案。

### 已有題目

用「新影片製作」範本開 Issue，補齊主題後留言：

```
@claude video-production 請依本 Issue 和 CLAUDE.md 製作這一集。先找關聯 PR，沒有才建立獨立分支與草稿 PR。附核心主張的來源、實際檢查結果和時間碼，回貼 PR 連結。不要合併。
```

若整合僅回傳建立 PR 的連結，先確認分支與差異，再由作者建立唯一的 PR。

## ② 作者在影片 PR 的 Conversation 留言

```
@codex 請執行本集影片內容審核。依 AGENTS.md 和 docs/video-review.md 審核 PR 最新版本的整集，包含未變更段落。查證核心說法、比喻、跨集銜接、字幕與動畫、實作示範及渲染品質。請實際檢視關鍵畫面。即使無缺陷也要用繁中逐項報告版本、時間碼、證據、判定及未驗證範圍。只回報，不改檔或提交。
```

「必修」指會讓觀眾學到錯誤核心觀念或無法照做。「建議」指容易誤解但不影響主結論。「待驗證」要說明缺少的版本、來源或實測。例：用查號台比喻 DNS 可以保留。若示範指令無法證明字幕宣稱的結果，應指出落差。

影片審核使用一般雲端任務。保留 `@codex review` 給程式碼審查。舊分支缺指引時，留言附上 main 已合併的規則連結與完整要求，明確指定影片的 PR head SHA。不要用 main 的影片代替受測版本。

### 報告驗收

先列出 Composition、受測 SHA、實際檢視的時間範圍與方式。針對核心說法、比喻、跨集銜接、字幕與動畫、實作示範、渲染品質及長片導流與原創價值七項各填一列。跨集銜接欄需同時回報獨立觀看結果，首集可略過前集比對。

| 項目與時間碼 | 原句或畫面 | 來源、實測或渲染證據 | 判定及原因 | 最小修正或缺少的證據 |
| --- | --- | --- | --- | --- |

判定用通過、必修、建議、待驗證或不適用。最後列出發布建議。抽幀只能證明所見畫面，不能證明音畫同步。無法渲染時仍需完成腳本查核並說明原因。

若 PR 只顯示任務連結，開啟結果核對報告並將結論留在 PR。收到表情、啟動通知或無重大問題的制式回覆，都不能算完成驗收。無回應時查 Codex 雲端任務、帳號與儲存庫授權。

## ③ 作者確認修改範圍後，在同一 PR 留言

```
@claude 請在原分支修正本集已確認的必修項目，待驗證處請補證據。逐項回覆問題編號、時間碼與驗證結果，不另開 PR。
```

推送後由作者再留言：

```
@codex 請執行影片內容複審。列出最新受測 SHA，依前次報告逐項標記已修正、部分修正、未修正或新增問題。提供時間碼、證據與未驗證範圍，重查改動段落的渲染結果。只回報，不改檔或提交。
```

作者確認核心問題已解決、關鍵主張有依據、成片已驗收，再決定是否合併與發布。

## 觸發與排查

| 作者留言位置 | 任務 | 執行規範 |
| --- | --- | --- |
| Issue | 提案、換一批 | [video-proposal](../.claude/skills/video-proposal/SKILL.md) |
| Issue | 選題並開始製作 | [video-production](../.claude/skills/video-production/SKILL.md) |
| PR | 影片初審 | [video-review](../.agents/skills/video-review/SKILL.md) |
| PR | 依報告修正 | [video-revision](../.claude/skills/video-revision/SKILL.md) |
| PR | 影片複審 | [video-recheck](../.agents/skills/video-recheck/SKILL.md) |
| PR | 由 Claude 初審或複審 | [video-review](../.claude/skills/video-review/SKILL.md) 或 [video-recheck](../.claude/skills/video-recheck/SKILL.md)，規則同上兩列 |

Claude Action 保留原始留言並附加選擇 Skill 的提示。Codex 沿用 GitHub 雲端任務，範例以 $ 加上 Skill 名稱明確指定。原本的「影片初審」「影片複審」也可由 AGENTS.md 指引。這些規則在代理接到任務後生效，不會自行建立任務或串接下一個代理。

先看[影片主題索引](episodes.md)。以下各行分別由作者發送。提案、選題在 Issue，初審、修正、複審在 PR 對話。

```text
@claude 提案
@claude video-production 我選第 2 題，開始製作
@codex 影片初審，使用 $video-review，依 AGENTS.md 查核最新 PR 整集並抽幀，回報時間碼與證據，不改檔。
@claude 修正必修項目，沿用本 PR，逐項附驗證結果。
@codex 影片複審，使用 $video-recheck，依 AGENTS.md 對照前次報告與最新提交，抽幀並逐項回報，不改檔。
```

也可以改請 Claude 審核，規則與 Codex 相同，只回報不改檔。同一集若由 Claude 製作，建議初審仍交給 Codex，Claude 審核當作第二意見或 Codex 無法使用時的替代。

```text
@claude 影片初審，依 .claude/skills/video-review 查核最新 PR 整集並抽幀，回報時間碼與證據，不改檔。
@claude 影片複審，依 .claude/skills/video-review 對照前次報告與最新提交，抽幀並逐項回報，不改檔。
```

Claude 接受具寫入權限的真人以小寫標記加空格及指令開頭的新留言、審查或新 Issue 標題及內文。PR 限本庫開啟中的分支。編輯、指派、引用範例不啟動。到 Actions → Claude Code 查看 authorize 與 claude 兩個工作。

Codex 使用既有 GitHub 整合，短句是任務提示。若只收到程式碼審查或沒有雲端任務，直接在 Codex 雲端貼上 PR 連結、最新 SHA 和上方完整審核要求。只有附時間碼與證據的報告才算完成。若報告只出現在任務頁，請將報告貼回 PR 再要求修正。

## 待審影片

本機直接開啟 `out/review/<Composition ID>/`，每集一個資料夾，例如 `out/review/DnsShort/`。製作中的預覽片段放 `out/review/<Composition ID>/preview/`，不會被上傳。此目錄受 .gitignore 排除，每個版本按 Composition ID 與受測提交 SHA 命名。請從已提交且乾淨的工作目錄執行，將範例 ID 換成本集。修正後重新渲染並標明新版本。

```sh
id=DnsShort
mkdir -p "out/review/$id"
npx --no-install remotion render src/index.ts "$id" "out/review/$id/$id-$(git rev-parse HEAD).mp4" --codec=h264
```

在 GitHub 上，Claude 工作成功結束後，若該目錄有 MP4，工作流程會將其存為本次執行的 Artifact。從 PR 的 Claude 執行連結進入 Actions 摘要，於 Artifacts 下載 video-review 開頭的壓縮檔，解壓後播放。提案不產生影片。附件依 GitHub 儲存庫的存取權限與保留期限管理，可能產生 Actions 儲存用量。勿放入私人或無權分享的素材。下載後核對 SHA，過期可依原提交重新渲染。

## 影片 Release

成片的正式存放處是 GitHub Release，影片不進 git 歷史。到 Actions →「Release review video」→ Run workflow，填 Composition ID 與要渲染的分支或 commit。工作流程會渲染並建立 tag 為 `<Composition ID>-<SHA 前 7 碼>` 的 pre-release，附上 MP4；同一 tag 重跑保留附件和文案。建立前依[文案規格](video-publish.md)準備同一版本的文案檔。到 Releases 頁下載。作者發布到社群後，把該 Release 的 pre-release 取消勾選，改為正式版。

## 發布與清理

由作者在影片 PR 的 Labels 手動切換狀態。每次只保留目前的狀態，避免誤判。

| 標籤 | 加上標籤的時機 | 待審 MP4 |
| --- | --- | --- |
| `ready-for-review` | 已上傳預覽，等待審片 | 保留 |
| `approved` | 作者確認內容 | 保留 |
| `published` | 已在社群發布，確認不再需要預覽 | 刪除本 PR 歷次預覽附件 |

先等渲染和上傳完成，記下社群連結與發布 SHA，需要留存時自行備份。加入 published 會立即觸發不可復原的清理，移除標籤無法還原。合併或 GitHub Approve 本身不會觸發。只對 PR 生效，請勿在 Issue 操作。

每次渲染只在 out/review/ 下放一個 Composition/Composition-SHA.mp4，SHA 必須對應已推送的 PR 最新提交。從 Issue 啟動時會比對同庫開啟中的 PR，無唯一對應會停止上傳。從 PR 啟動時只比對當前 PR。已標記 published 時略過上傳。

清理只處理 Claude 工作流程產生的 `video-review-pr-<PR編號>-<執行ID>-<嘗試次數>`，保留其他 PR、無編號舊附件、原始碼、本機檔案和社群貼文。到 Actions 的 Clean published video previews 查刪除紀錄。若上傳與清理同時發生或清理失敗，確認仍有 published 標籤後重新執行清理工作即可。

### Claude Action 的任務與驗證紀錄

自然語言會依留言關鍵字分流。建議以明確指令開頭，再寫範圍，避免混合要求被誤判。

| 位置 | 留言範例 |
| --- | --- |
| Issue | `@claude video-proposal 請提三個主題，等我選` |
| Issue | `@claude video-production 製作第 2 題，開草稿 PR` |
| PR | `@claude video-review 初審整集，只回報` |
| PR | `@claude video-recheck 依前次報告逐項複審，只回報` |
| PR | `@claude video-revision 請只修正 TCP-7` |

Action 在切換工作分支前讀取 main 的規則，將內容放入 Claude 的系統提示。Summary 列出階段、規則版本、實際讀入的檔案及執行結果。此紀錄可驗證規則載入，無法證明模型逐條遵守。一般任務顯示 general。

製作與修正推送後，Claude 須依提示寫出未追蹤的 `out/review/target.json`，例如
`{"pr":21,"sha":"0123456789abcdef0123456789abcdef01234567","composition":"TcpShort"}`。
缺檔或版本不符會失敗。獨立工作從同倉庫 PR head 安裝依賴、檢查型別、完整渲染並驗證 artifact 上傳。已 published 跳過上傳。預覽 artifact 與手動 Release 是不同交付管道。

## 社群發布

以 `@claude video-publish` 準備文案，再依[手動發布指南](video-publish.md)選擇平台與確認上傳。
