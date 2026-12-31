// 用真的瀏覽器（Remotion 附的 chrome-headless-shell）開一個本機網站，記錄每次打開時：
// 瀏覽器有沒有去要那張圖、網站回了什麼、送了幾個位元組、畫面上是舊圖還是新圖。
// node docs/evidence/CacheShort/run_experiment.mjs   （Node 22 以上，不用安裝套件，約 15 秒）
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { deflateSync, crc32 } from "node:zlib";

const here = path.dirname(fileURLToPath(import.meta.url));
const MAX_AGE = 10; // 秒
const ROUNDS = 3;

// 找 Remotion 下載過的 chrome-headless-shell，也可以用 CHROME 指定。
const findChrome = () => {
  if (process.env.CHROME) return process.env.CHROME;
  for (let dir = here; dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const base = path.join(dir, "node_modules/.remotion/chrome-headless-shell");
    if (!fs.existsSync(base)) continue;
    const hit = fs.readdirSync(base, { recursive: true }).find((p) => path.basename(p) === "chrome-headless-shell" && fs.statSync(path.join(base, p)).isFile());
    if (hit) return path.join(base, hit);
  }
  throw new Error("找不到 chrome-headless-shell，請用 CHROME=路徑 指定");
};

// 一張 240×180 的 PNG：左上角一塊純色，其餘是雜訊，讓檔案有實際大小。
const png = (rgb) => {
  const W = 240, H = 180, noise = randomBytes(W * H * 3), rows = [];
  for (let y = 0; y < H; y++) {
    const row = Buffer.from(noise.subarray(y * W * 3, (y + 1) * W * 3));
    if (y < 40) for (let x = 0; x < 40; x++) row.set(rgb, x * 3);
    rows.push(Buffer.from([0]), row);
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), len = Buffer.alloc(4), crc = Buffer.alloc(4);
    len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
};
const OLD = png([255, 106, 0]), NEW = png([0, 90, 255]);

const site = () => {
  const state = { photo: OLD, log: [], bytes: 0 };
  const server = http.createServer((req, res) => {
    if (req.url === "/photo.png") {
      const tag = `"${createHash("sha256").update(state.photo).digest("hex").slice(0, 8)}"`;
      const asked = req.headers["if-none-match"] ?? null;
      const same = asked === tag;
      const before = req.socket.bytesWritten;
      res.writeHead(same ? 304 : 200, { "Cache-Control": `max-age=${MAX_AGE}`, ETag: tag, ...(same ? {} : { "Content-Type": "image/png", "Content-Length": state.photo.length }) });
      res.end(same ? undefined : state.photo, () => state.log.push({ status: same ? 304 : 200, asked, bytes: req.socket.bytesWritten - before }));
    } else {
      res.writeHead(req.url === "/" ? 200 : 404, { "Content-Type": "text/html", "Cache-Control": "no-store" });
      res.end(req.url === "/" ? '<!doctype html><link rel="icon" href="data:,"><img src="/photo.png">' : "");
    }
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ state, server, url: `http://127.0.0.1:${server.address().port}/` })));
};

const openChrome = async (exe) => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cache-short-"));
  const proc = spawn(exe, ["--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const ws = await new Promise((ok, no) => {
    let text = "";
    proc.stderr.on("data", (d) => { text += d; const m = text.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
    proc.on("exit", () => no(new Error(text)));
  });
  const sock = new WebSocket(ws);
  await new Promise((ok) => (sock.onopen = ok));
  let id = 0;
  const waiting = new Map(), events = [];
  sock.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); }
    else events.push(m);
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); sock.send(JSON.stringify({ id, method, params, sessionId })); });
  const { product } = await send("Browser.getVersion");
  const { targetInfos } = await send("Target.getTargets");
  const { sessionId } = await send("Target.attachToTarget", { targetId: targetInfos.find((t) => t.type === "page").targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);
  await page("Page.enable"); await page("Network.enable");
  const loaded = async (act) => {
    events.length = 0;
    await act();
    for (let i = 0; i < 200 && !events.some((e) => e.method === "Page.loadEventFired"); i++) await wait(25);
    await wait(150);
  };
  return {
    product,
    // 先離開再回來，等於關掉分頁後重新打開，不是按重新整理
    visit: async (url) => { await loaded(() => page("Page.navigate", { url: "about:blank" })); await loaded(() => page("Page.navigate", { url })); },
    reload: (ignoreCache) => loaded(() => page("Page.reload", { ignoreCache })),
    // 瀏覽器自己的說法：這張圖是不是從快取拿的
    fromCache: () => events.some((e) => e.method === "Network.requestServedFromCache") || events.some((e) => e.method === "Network.responseReceived" && e.params.response.url.endsWith("photo.png") && (e.params.response.fromDiskCache || e.params.response.fromPrefetchCache)),
    see: async () => {
      const { result } = await page("Runtime.evaluate", { expression: "(()=>{const i=document.images[0],c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(i,10,10,1,1,0,0,1,1);return [...x.getImageData(0,0,1,1).data].join()})()" });
      return result.value.startsWith("255,106,0") ? "舊圖" : result.value.startsWith("0,90,255") ? "新圖" : "?" + result.value;
    },
    close: async () => { proc.removeAllListeners("exit"); const gone = new Promise((ok) => proc.on("exit", ok)); send("Browser.close").catch(() => {}); await gone; sock.close(); fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); },
  };
};

// 一輪：每一步記下瀏覽器對那張圖做了什麼
const round = async (exe, name, steps) => {
  const { state, server, url } = await site();
  const chrome = await openChrome(exe);
  const rows = [];
  let start = 0;
  for (const [at, what, act] of steps) {
    if (start) await wait(Math.max(0, start + at * 1000 - Date.now()));
    if (act === "swap") { state.photo = NEW; rows.push({ at, what }); continue; }
    state.log.length = 0;
    if (!start) start = Date.now();
    const t = (Date.now() - start) / 1000;
    if (act === "visit") await chrome.visit(url); else await chrome.reload(act === "force");
    rows.push({ at: Number(t.toFixed(1)), what, requests: state.log.length, ...(state.log[0] ?? {}), fromCache: chrome.fromCache(), sees: await chrome.see() });
  }
  await chrome.close();
  server.closeAllConnections(); server.close();
  return { name, product: chrome.product, rows };
};

const CASES = {
  changed: [[0, "第一次打開", "visit"], [2, "網站換了新圖"  , "swap"], [5, "期限內再打開", "visit"], [13, "過期後再打開", "visit"]],
  same: [[0, "第一次打開", "visit"], [13, "過期後再打開，圖沒換過", "visit"]],
  reload: [[0, "第一次打開", "visit"], [2, "網站換了新圖", "swap"], [4, "期限內按重新整理", "reload"], [6, "期限內強制重新整理", "force"]],
};
const exe = findChrome();
const jobs = Object.entries(CASES).flatMap(([name, steps]) => Array.from({ length: ROUNDS }, (_, i) => round(exe, `${name}_${i + 1}`, steps)));
const runs = await Promise.all(jobs);
const out = { browser: runs[0].product, node: process.version, os: `${os.type()} ${os.release()}`, maxAgeSeconds: MAX_AGE, photoBytes: { old: OLD.length, new: NEW.length }, runs: runs.map(({ name, rows }) => ({ name, rows })) };
fs.writeFileSync(path.join(here, "result.json"), JSON.stringify(out, null, 1) + "\n");
console.log(out.browser, out.photoBytes);
for (const r of out.runs) { console.log(r.name); for (const x of r.rows) console.log("  ", JSON.stringify(x)); }
