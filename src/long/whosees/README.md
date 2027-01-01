# WhoSeesLong

橫式長片，1920×1080，約 13 分鐘。跟著同一次上網往前走，看 Wi-Fi 的主人、電信公司和網站各能讀到什麼。主要發現：你也可能和壞人做出同一把鑰匙，檢查憑證那一步才擋得下來。

- `script.ts`：全部旁白，也是字幕和時間軸的來源。要改字就改這裡，畫面會跟著移動。
- `takes.json`：錄好旁白後，填入每句的實際秒數，例如 `{"mid-04": 4.2}`。沒填的用字數估計。
- `measured.ts`：片中的實測數字，來自 [實驗證據](../../../docs/evidence/WhoSeesLong/README.md)。
- `act1.tsx`（開場、條件、沒上鎖）、`act2.tsx`（鑰匙、中間有人）、`act3.tsx`（檢查證件、檢查也會漏）、`act4.tsx`（還露出什麼、猜頁面）、`act5.tsx`（網站那一頭、總表、結尾）。
- `kit.tsx`：路上的三個人、筆記、信、憑證。時間軸、字幕和進度條在共用的 `../film.tsx`。

畫面裡標明不是實測的：VPN、清掉 cookie 就像新的人、76 位數。日記內容和凌晨的時間是故事。

對應短片：第 1 集 HttpsLockShort（鑰匙怎麼來）、第 18 集（網站那一頭）、第 19 集（還露出什麼）。

## 配樂

時間軸變了就要重做。先更新 `scripts/make-story-bgm.mjs` 的 `who-sees` 一列，再執行：

```text
node scripts/make-story-bgm.mjs who-sees
npx remotion ffmpeg -y -i public/music/who-sees-bgm.wav -c:a libmp3lame -b:a 128k public/music/who-sees-bgm.mp3
```

wav 超過 GitHub 的檔案上限，只提交 mp3。
