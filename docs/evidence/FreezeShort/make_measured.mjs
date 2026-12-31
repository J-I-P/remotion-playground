// 把 result.json 轉成 src/shorts/freeze/measured.ts。node docs/evidence/FreezeShort/make_measured.mjs
import fs from "node:fs";
const here = new URL(".", import.meta.url);
const { browser, runs } = JSON.parse(fs.readFileSync(new URL("result.json", here)));
const CASES = { calm: "call_0", slow: "call_500", keep: "call_500_keep", film: "file" };
const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const out = {};
for (const [name, id] of Object.entries(CASES)) {
  const all = runs.filter((r) => r.name.replace(/_\d$/, "") === id);
  out[name] = {
    stop: mid(all.map((r) => r.longest_after_ms)),
    kept: mid(all.map((r) => r.kept_before_ms)),
    late: all[0].late_before_ms === undefined ? 0 : mid(all.map((r) => r.late_before_ms)),
    changes: all[0].per_frame.map(([t]) => t).filter((t) => t > -1500 && t < 6500),
  };
}
fs.writeFileSync(new URL("../../../src/shorts/freeze/measured.ts", here), `// Made by docs/evidence/FreezeShort/make_measured.mjs from ${browser}. Do not edit by hand.
// All in ms. stop: the longest one picture stayed up after the road got slow; kept: held back
// before that; late: how far behind the picture was (medians of 3 rounds). changes: when the
// picture changed in round 1, counted from the moment the road got slow.
export const MEASURED = ${JSON.stringify(out)};
`);
for (const [k, v] of Object.entries(out)) console.log(k, v.stop, v.kept, v.late, v.changes.length);
