// 從 UploadCallLong/web 的紀錄取數字，寫成 src/shorts/turn/measured.ts。
// 網頁取 3 輪所有網頁的中位數。視訊和上傳取 3 輪各自數字的中間值。
// node docs/evidence/TurnShort/make_measured.mjs
import fs from "node:fs";
const dir = new URL("../UploadCallLong/web/", import.meta.url);
const mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const { rounds } = JSON.parse(fs.readFileSync(new URL("result.json", dir), "utf8"));
const out = {};
for (const [name, id] of Object.entries({ one: "long500", turns: "sqm" })) {
  const pages = [1, 2, 3].flatMap((i) => fs.readFileSync(new URL(`pages_${id}_${i}.csv`, dir), "utf8").trim().split("\n").slice(1).map((l) => Number(l.split(",")[3])));
  out[name] = { video: Math.round(mid(rounds[id].map((r) => r.video_settled.median_ms))), page: Math.round(mid(pages)), upload: Number(mid(rounds[id].map((r) => r.upload_mbps_settled)).toFixed(1)) };
}
fs.writeFileSync(new URL("../../../src/shorts/turn/measured.ts", import.meta.url), `// Made by docs/evidence/TurnShort/make_measured.mjs. Do not edit by hand.
// video: one way in ms. page: a whole page in ms. upload: Mbps.
export const MEASURED = ${JSON.stringify(out, null, 2)};
`);
console.log(out);
