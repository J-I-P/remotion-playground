// 從 UploadCallLong/web 的紀錄取 3 輪所有網頁的中位數，寫成 src/shorts/page/measured.ts。
// node docs/evidence/PageShort/make_measured.mjs
import fs from "node:fs";
const dir = new URL("../UploadCallLong/web/", import.meta.url);
const mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const out = {};
for (const [name, id] of Object.entries({ quiet: "quiet", busy: "long500", split: "split500" })) {
  const rows = [1, 2, 3].flatMap((i) => fs.readFileSync(new URL(`pages_${id}_${i}.csv`, dir), "utf8").trim().split("\n").slice(1).map((l) => l.split(",").map(Number)));
  out[name] = { pages: rows.length, connect: Math.round(mid(rows.map((r) => r[1]))), first: Math.round(mid(rows.map((r) => r[2]))), all: Math.round(mid(rows.map((r) => r[3]))) };
}
fs.writeFileSync(new URL("../../../src/shorts/page/measured.ts", import.meta.url), `// Made by docs/evidence/PageShort/make_measured.mjs. Do not edit by hand.
// Medians over all pages of 3 rounds, in ms from the first packet: connected, first part of the page, all of it.
export const MEASURED = ${JSON.stringify(out, null, 2)};
`);
console.log(out);
