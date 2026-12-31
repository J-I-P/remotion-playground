# UploadCallLong

橫式長片，1920×1080，約 16 分 28 秒。開場情境先播，再接 `../opener.tsx` 的長片片頭。

- `script.ts`：全部旁白，也是字幕和時間軸的來源。要改字就改這裡，畫面會跟著移動。
- `takes.json`：錄好旁白後，填入每句的實際秒數，例如 `{"cause-01": 4.2}`。沒填的用字數估計。
- `road.tsx`：路口排隊的示意動畫。逐幀模擬封包進出，不是實測回放。
- `act1.tsx`、`act2.tsx`、`act3.tsx`、`act-real.tsx`、`act-limits.tsx`：各段畫面，用「第幾句」定位，不寫死幀數。
- `act-real.tsx` 裡「對方看到的你」，換畫面的時間是實測第 3 輪重播，人像是示意。
- `act-limits.tsx` 的數字抄自 `docs/evidence/UploadCallLong/LIMITS.md`，重跑實驗要一起改。
- `kit.tsx`：字幕、章節標題、折線圖、名詞卡等共用元件。
- `measured.ts`：實測折線，由 `docs/evidence/UploadCallLong/make_measured.py` 產生。

## 配樂

時間軸變了就要重做。先把 `scripts/make-story-bgm.mjs` 的 `upload-call` 一列改成新的章節起點，再執行：

```text
node scripts/make-story-bgm.mjs upload-call
npx remotion ffmpeg -y -i public/music/upload-call-bgm.wav -c:a libmp3lame -b:a 128k public/music/upload-call-bgm.mp3
```

wav 超過 GitHub 的檔案上限，只提交 mp3。
