# ReliabilityLong

橫式長片，1920×1080，約 14 分鐘。

- `script.ts`：全部旁白，也是字幕和時間軸的來源。要改字就改這裡，畫面會跟著移動。
- `takes.json`：錄好旁白後，填入每句的實際秒數，例如 `{"open-01": 4.2}`。沒填的用字數估計。
- `../opener.tsx`：長片共用的片頭，換標題、問題和各章短名就能用在下一支。
- `cards.tsx`：名詞說明畫面，以及上方常駐的名詞小標。
- `part1.tsx`、`part2.tsx`：各段畫面，用「第幾句」定位，不寫死幀數。
- `measured.ts`：實測數據，由 `docs/evidence/ReliabilityLong/make_measured.py` 產生。

## 配樂

時間軸變了就要重做。先把 `scripts/make-story-bgm.mjs` 的 `reliability` 一列改成新的章節起點，再執行：

```text
node scripts/make-story-bgm.mjs reliability
npx remotion ffmpeg -y -i public/music/reliability-bgm.wav -c:a libmp3lame -b:a 128k public/music/reliability-bgm.mp3
```

wav 超過 GitHub 的檔案上限，只提交 mp3。
