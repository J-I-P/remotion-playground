# PageLoadLong

橫式長片，1920×1080，約 12 分 32 秒。跟著一次 Enter 從頭走到尾：主角每走完一趟來回，碼表才會前進。

- `script.ts`：全部旁白，也是字幕和時間軸的來源。要改字就改這裡，畫面會跟著移動。
- `takes.json`：錄好旁白後，填入每句的實際秒數，例如 `{"dns-01": 4.2}`。沒填的用字數估計。
- `laps.ts`：主角走的每一趟來回。碼表和腳步讀同一組數字。
- `measured.ts`：片中的實測數字，來自 [實驗證據](../../../docs/evidence/PageLoadLong/README.md)。
- `act1.tsx`（開場、條件、查地址）、`act2.tsx`（找對門、確認）、`act3.tsx`（做鑰匙）、`act4.tsx`（送網頁）、`act5.tsx`（怎麼變快、總結）。
- `kit.tsx`：路、碼表、信、長條圖等元件。通用的文字與框沿用 `../upload/kit.tsx`。

推論、不是實測的一段：掉最後一塊為什麼要等很久，畫面右下有標示。主角走路的速度是示意，不是實際比例。

## 配樂

時間軸變了就要重做。先更新 `scripts/make-story-bgm.mjs` 的 `page-load` 一列，再執行：

```text
node scripts/make-story-bgm.mjs page-load
npx remotion ffmpeg -y -i public/music/page-load-bgm.wav -c:a libmp3lame -b:a 128k public/music/page-load-bgm.mp3
```

wav 超過 GitHub 的檔案上限，只提交 mp3。
