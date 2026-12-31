// 用真的瀏覽器量：資料晚到時，畫面會不會停住？
// node docs/evidence/FreezeShort/run_experiment.mjs [--quick]   （Node 22 以上，不用安裝套件，約 5 分鐘）
//
// 視訊（call_*）：同一頁裡兩個 WebRTC 連線，一個送、一個收，中間的 UDP 由本程式轉送。
//   送的方向固定晚 20 毫秒，順序不變、不掉封包，加上每個封包 0 到 JITTER 毫秒的隨機快慢（call_smooth 沒有）。
//   call_smooth、call_0：沒有別的變化。call_500：第 CHANGE 秒起再多晚 500 毫秒。
//   call_500_keep：同 call_500，但要求瀏覽器手邊留 1 秒（jitterBufferTarget = 1000）。
// 看影片（file）：瀏覽器播一個本機網站的影片檔，網站照播放速度的 1.5 倍送，第 CHANGE 秒起停送 500 毫秒。
//
// 每格畫面上畫了自己的編號，收的那邊在每次換畫面時讀出編號和時間。
// 事先決定的指標：改變之後，同一張畫面最久停了幾毫秒；改變之前，手邊平均留了多少（getStats 的 jitterBufferDelay，影片檔用 video.buffered）。
// 除了 call_500_keep，緩衝都用瀏覽器的預設值。每種 3 輪，全部輸出。
// 先用 --quick 試跑過一次（那時沒有隨機快慢，改試多晚 40 毫秒），之後才定成現在這幾種。
import { execFileSync, spawn } from "node:child_process";
import dgram from "node:dgram";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";

const here = path.dirname(fileURLToPath(import.meta.url));
const QUICK = process.argv.includes("--quick");
const ROUNDS = QUICK ? 1 : 3;
const [CHANGE, END, FPS, BASE, JITTER] = [8, 16, 30, 20, 40]; // 秒、秒、每秒幾張、毫秒、毫秒

const find = (name, sub) => {
  for (let dir = here; dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const base = path.join(dir, "node_modules", sub);
    if (!fs.existsSync(base)) continue;
    const hit = fs.readdirSync(base, { recursive: true }).find((p) => path.basename(p) === name && fs.statSync(path.join(base, p)).isFile());
    if (hit) return path.join(base, hit);
  }
  throw new Error(`找不到 ${name}`);
};
const exe = process.env.CHROME ?? find("chrome-headless-shell", ".remotion/chrome-headless-shell");

// 頁面：畫編號、送、收、讀編號。編號用 12 條黑白粗條，壓縮後也讀得出來。
const PAGE = `<!doctype html><link rel="icon" href="data:,"><video id="v" muted playsinline width="384" height="216"></video><script>
const W=384,H=216,BITS=12,v=document.getElementById("v");
const canvas=()=>Object.assign(document.createElement("canvas"),{width:W,height:H});
const draw=(x,n)=>{for(let i=0;i<BITS;i++){x.fillStyle=(n>>i)&1?"#fff":"#000";x.fillRect(i*32,0,32,H)}};
const eye=canvas().getContext("2d",{willReadFrequently:true});
const read=()=>{eye.drawImage(v,0,0,W,H);let n=0;for(let i=0;i<BITS;i++)if(eye.getImageData(i*32+16,H/2,1,1).data[0]>127)n|=1<<i;return n};
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const late=(p)=>Promise.race([p,sleep(5000).then(()=>{throw new Error("沒有本機位址")})]);
const relay=(q)=>fetch("/relay?"+q).then(r=>r.json());
const watch=(shown)=>{const f=(now)=>{shown.push([performance.now(),read()]);v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)};
const local=(pc)=>new Promise(ok=>{pc.onicecandidate=({candidate:c})=>{if(c&&c.protocol==="udp"&&/^[0-9.]+$/.test(c.address))ok(c)}});
const moved=(c,port)=>{const p=c.candidate.split(" ");p[5]=String(port);return{candidate:p.join(" "),sdpMid:c.sdpMid,sdpMLineIndex:c.sdpMLineIndex}};
const bare=(d)=>({type:d.type,sdp:d.sdp.split("\\r\\n").filter(l=>!l.startsWith("a=candidate")).join("\\r\\n")});
async function call(change,end,fps,jitter,extra,keep,plan){
  const c=canvas(),x=c.getContext("2d"),drawn=[],shown=[],stats=[];let n=0;
  const tick=()=>{n++;draw(x,n);drawn.push([performance.now(),n])};tick();setInterval(tick,1000/fps);
  const a=new RTCPeerConnection(),b=new RTCPeerConnection();
  c.captureStream(fps).getTracks().forEach(t=>a.addTrack(t));
  b.ontrack=(e)=>{if(keep)e.receiver.jitterBufferTarget=keep;v.srcObject=new MediaStream([e.track]);v.play();watch(shown)};
  const ca=local(a),cb=local(b);
  await a.setLocalDescription();await b.setRemoteDescription(bare(a.localDescription));
  await b.setLocalDescription();await a.setRemoteDescription(bare(b.localDescription));
  const [pa,pb]=[await late(ca),await late(cb)];
  const r=await relay("a="+pa.port+"&b="+pb.port+"&host="+pa.address+"&jitter="+jitter);
  await a.addIceCandidate(moved(pb,r.toB));await b.addIceCandidate(moved(pa,r.toA));
  for(let i=0;i<200&&!shown.length;i++)await sleep(25);
  if(!shown.length)throw new Error("沒有畫面 "+a.iceConnectionState);
  const t0=performance.now();let set=false;
  while(performance.now()-t0<end*1000){
    if(!set&&performance.now()-t0>=change*1000){set=performance.now();await relay(plan?plan.shift()[1]:"extra="+extra)}
    if(plan&&set&&plan.length&&performance.now()-t0>=plan[0][0]*1000)await relay(plan.shift()[1]);
    for(const s of (await b.getStats()).values())if(s.type==="inbound-rtp")stats.push([performance.now()-t0,s.jitterBufferDelay,s.jitterBufferEmittedCount,s.freezeCount,s.totalFreezesDuration,s.framesDecoded,s.framesDropped,s.packetsLost]);
    await sleep(100);
  }
  return{t0,changed:set-t0,drawn,shown,stats};
}
async function file(change,end){
  const shown=[],stock=[];watch(shown);v.src="/movie.webm";await v.play();
  for(let i=0;i<200&&!shown.length;i++)await sleep(25);
  const t0=performance.now();let set=false,waited=0;v.onwaiting=()=>waited++;
  while(performance.now()-t0<end*1000){
    if(!set&&performance.now()-t0>=change*1000){set=performance.now();await relay("hold=500")}
    const b=v.buffered;stock.push([performance.now()-t0,b.length?b.end(b.length-1)-v.currentTime:0]);await sleep(100);
  }
  return{t0,changed:set-t0,shown,stock,waited};
}
</script>`;

const site = (movie, seconds) => {
  const state = { extra: 0, hold: 0, jitter: 0, socks: [] };
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, "http://x");
    const q = Object.fromEntries(u.searchParams);
    if (u.pathname === "/relay") {
      let out = {};
      if (q.extra) state.extra = Number(q.extra);
      if (q.hold) { state.hold = Date.now() + Number(q.hold); state.wall = performance.now() + Number(q.hold); }
      if (q.jitter) state.jitter = Number(q.jitter);
      if (q.rough) state.rough = Number(q.rough);
      if (q.a) out = await relay(state, q.host, Number(q.a), Number(q.b));
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(out));
    }
    if (u.pathname === "/movie.webm") {
      res.writeHead(200, { "Content-Type": "video/webm", "Content-Length": movie.length });
      const step = Math.ceil((movie.length / seconds) * 1.5 * 0.02);
      for (let i = 0; i < movie.length && !res.destroyed; i += step) {
        while (Date.now() < state.hold) await wait(5);
        res.write(movie.subarray(i, i + step));
        await wait(20);
      }
      return res.end();
    }
    res.writeHead(u.pathname === "/" ? 200 : 404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(u.pathname === "/" ? PAGE : "");
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ state, server, url: `http://127.0.0.1:${server.address().port}/` })));
};

// a 送給 toB 的，晚一點再由 toA 交給 b；b 回給 toA 的，馬上由 toB 交給 a。
// host 是瀏覽器給的本機位址，封包不會離開這台電腦。
// 忽快忽慢（rough）：每 100 毫秒重抽一次，這段時間的封包都多晚一樣久。
const bump = (state) => {
  if (!state.rough) return 0;
  const now = performance.now();
  if (now >= (state.again ?? 0)) { state.again = now + 100; state.bump = Math.random() * state.rough; }
  return state.bump;
};
const relay = async (state, host, a, b) => {
  const open = () => new Promise((ok) => { const s = dgram.createSocket("udp4"); s.bind(0, host, () => ok(s)); });
  const [toB, toA] = [await open(), await open()];
  state.socks = [toB, toA];
  const line = [];
  let last = 0;
  toB.on("message", (m, from) => { if (from.port === a) line.push([(last = Math.max(last, performance.now() + BASE + state.extra + Math.random() * state.jitter + bump(state), state.wall ?? 0)), m]); });
  toA.on("message", (m, from) => { if (from.port === b) toB.send(m, a, host); });
  state.timer = setInterval(() => { while (line.length && line[0][0] <= performance.now()) toA.send(line.shift()[1], b, host); }, 1);
  return { toB: toB.address().port, toA: toA.address().port };
};

const run = async (movie, seconds, expression) => {
  const { state, server, url } = await site(movie, seconds);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "freeze-short-"));
  const proc = spawn(exe, ["--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--allow-loopback-in-peer-connection", "--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const gone = new Promise((ok) => proc.on("exit", ok));
  try {
    const ws = await new Promise((ok, no) => {
      let text = "";
      proc.stderr.on("data", (d) => { text += d; const m = text.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
      gone.then(() => no(new Error(text)));
    });
    const sock = new WebSocket(ws);
    await new Promise((ok) => (sock.onopen = ok));
    let id = 0;
    const waiting = new Map();
    let loaded;
    const ready = new Promise((ok) => (loaded = ok));
    sock.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.method === "Page.loadEventFired") loaded();
      if (m.id) { waiting.get(m.id)(m); waiting.delete(m.id); }
    };
    const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, (m) => (m.error ? no(new Error(m.error.message)) : ok(m.result))); sock.send(JSON.stringify({ id, method, params, sessionId })); });
    const { product } = await send("Browser.getVersion");
    const { targetInfos } = await send("Target.getTargets");
    const { sessionId } = await send("Target.attachToTarget", { targetId: targetInfos.find((t) => t.type === "page").targetId, flatten: true });
    await send("Page.enable", {}, sessionId);
    await send("Page.navigate", { url }, sessionId);
    await ready;
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    sock.close();
    return { product, ...result.value };
  } finally {
    clearInterval(state.timer);
    state.socks.forEach((s) => s.close());
    proc.kill();
    await gone;
    server.closeAllConnections(); server.close();
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
};

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
// 每次「換成另一張」的時間，和它停了多久
const digest = (r) => {
  const at = r.shown.map(([t, n]) => [t - r.t0, n]).filter(([, n], i, a) => !i || a[i - 1][1] !== n);
  const holds = at.slice(1).map(([t], i) => [at[i][0], t - at[i][0]]);
  const before = holds.filter(([t]) => t > 3000 && t < r.changed - 200), after = holds.filter(([t, h]) => t + h > r.changed);
  const longest = after.reduce((m, h) => (h[1] > m[1] ? h : m), [0, 0]);
  const out = { changed_ms: Math.round(r.changed), longest_before_ms: Math.round(Math.max(...before.map((h) => h[1]))), longest_after_ms: Math.round(longest[1]), longest_after_at_ms: Math.round(longest[0] - r.changed) };
  if (r.drawn) {
    const born = new Map(r.drawn.map(([t, n]) => [n % 4096, t - r.t0]));
    const late = at.map(([t, n]) => [t, t - born.get(n)]).filter(([, l]) => l >= 0);
    const [p, q] = [r.stats.findLast((s) => s[0] < 3000), r.stats.findLast((s) => s[0] < r.changed)];
    out.kept_before_ms = Math.round(((q[1] - p[1]) / (q[2] - p[2])) * 1000);
    out.late_before_ms = Math.round(median(late.filter(([t]) => t > 3000 && t < r.changed).map((l) => l[1])));
    out.late_after_ms = Math.round(median(late.filter(([t]) => t > r.changed + 3000).map((l) => l[1])));
    const end = r.stats.at(-1);
    out.freezes_chrome = end[3]; out.freeze_s_chrome = end[4]; out.lost = end[7];
    out.per_frame = late.map(([t, l]) => [Math.round(t - r.changed), Math.round(l)]);
  } else {
    out.kept_before_ms = Math.round(r.stock.findLast((s) => s[0] < r.changed)[1] * 1000);
    out.waiting_events = r.waited;
    out.per_frame = holds.map(([t, h]) => [Math.round(t - r.changed), Math.round(h)]);
  }
  return out;
};

// 影片檔：每格也是編號條，用 Remotion 附的 ffmpeg 做，約 200 kbps
const seconds = 40;
const png = (n) => {
  const row = Buffer.alloc(1 + 384 * 3);
  for (let i = 0; i < 12; i++) if ((n >> i) & 1) row.fill(255, 1 + i * 96, 97 + i * 96);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), len = Buffer.alloc(4), crc = Buffer.alloc(4);
    len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(384, 0); head.writeUInt32BE(216, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(Buffer.concat(Array(216).fill(row)))), chunk("IEND", Buffer.alloc(0))]);
};
const makeMovie = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "freeze-movie-"));
  const ff = find("ffmpeg", "@remotion"), out = path.join(dir, "movie.webm");
  for (let n = 1; n <= seconds * FPS; n++) fs.writeFileSync(path.join(dir, `${String(n).padStart(5, "0")}.png`), png(n));
  execFileSync(ff, ["-y", "-framerate", String(FPS), "-start_number", "1", "-i", path.join(dir, "%05d.png"), "-c:v", "libvpx", "-b:v", "200k", "-pix_fmt", "yuv420p", out], { stdio: "ignore", env: { ...process.env, DYLD_LIBRARY_PATH: path.dirname(ff) } });
  const movie = fs.readFileSync(out);
  fs.rmSync(dir, { recursive: true });
  return movie;
};
// 第二組（--adapt，另存 adapt.json）：備用量會不會自己變？都用瀏覽器的預設值。
//   rough：第 8 到 20 秒路變得忽快忽慢（每 100 毫秒換一個，多晚 0 到 150 毫秒），其他時候很順。
//   stall：第 8 秒起整條路停 500 毫秒，之後一次放行，其他時候很順。
// 事先決定看：每秒的平均備用量、畫面晚多少、同一張最久停多久、沒播出來的張數。
const series = (r) => {
  const at = r.shown.map(([t, n]) => [t - r.t0, n]).filter(([, n], i, a) => !i || a[i - 1][1] !== n);
  const born = new Map(r.drawn.map(([t, n]) => [n % 4096, t - r.t0]));
  const late = at.map(([t, n]) => [t, t - born.get(n), n]);
  const seconds = [];
  for (let k = 0; k + 1 <= Math.floor(r.stats.at(-1)[0] / 1000); k++) {
    const of = (t) => r.stats.findLast((s) => s[0] <= t) ?? r.stats[0];
    const [p, q] = [of(k * 1000), of((k + 1) * 1000)];
    const mine = late.filter(([t]) => t >= k * 1000 && t < (k + 1) * 1000);
    seconds.push({ s: k, kept: q[2] > p[2] ? Math.round(((q[1] - p[1]) / (q[2] - p[2])) * 1000) : null, late: Math.round(median(mine.map((l) => l[1]))), hold: Math.round(Math.max(0, ...mine.slice(1).map((l, i) => l[0] - mine[i][0]))), shown: mine.length, skipped: q[6] - p[6] });
  }
  const frames = late.filter(([t]) => t > r.changed - 1000 && t < r.changed + 3000).map(([t, l, n]) => [Math.round(t - r.changed), Math.round(l), n]);
  return { changed_ms: Math.round(r.changed), lost: r.stats.at(-1)[7], seconds, frames };
};
if (process.argv.includes("--adapt")) {
  const ROUGH = Number(process.env.ROUGH ?? 150);
  const CASES = { rough: `call(8,50,${FPS},0,0,0,[[8,"rough=${ROUGH}"],[20,"rough=0"]])`, stall: `call(8,20,${FPS},0,0,0,[[8,"hold=500"]])` };
  const runs = [];
  let browser;
  for (let i = 1; i <= ROUNDS; i++) for (const [name, expression] of Object.entries(CASES)) {
    const r = await run(Buffer.alloc(1), 1, expression);
    browser = r.product;
    const d = series(r);
    runs.push({ name: `${name}_${i}`, ...d });
    console.log(name, i, "留", d.seconds.map((x) => x.kept).join(" "), "\n  晚", d.seconds.map((x) => x.late).join(" "), "\n  停", d.seconds.map((x) => x.hold).join(" "), "\n  張", d.seconds.map((x) => x.shown).join(" "), "跳", d.seconds.map((x) => x.skipped).join(" "));
  }
  if (!QUICK) fs.writeFileSync(path.join(here, "adapt.json"), JSON.stringify({ browser, node: process.version, os: `${os.type()} ${os.release()}`, fps: FPS, base_delay_ms: BASE, runs }).replaceAll('{"name"', '\n{"name"') + "\n");
  process.exit(0);
}
const movie = makeMovie();
const call = (jitter, extra, keep = 0) => `call(${CHANGE},${END},${FPS},${jitter},${extra},${keep})`;
const CASES = { call_smooth: call(0, 0), call_0: call(JITTER, 0), call_500: call(JITTER, 500), call_500_keep: call(JITTER, 500, 1000), file: `file(${CHANGE},${END})` };
const runs = [];
let browser;
for (let i = 1; i <= ROUNDS; i++) {
  for (const [name, expression] of Object.entries(CASES)) {
    const r = await run(movie, seconds, expression);
    browser = r.product;
    const d = digest(r);
    runs.push({ name: `${name}_${i}`, ...d });
    console.log(name, i, JSON.stringify({ ...d, per_frame: undefined }));
  }
}
const out = { browser, node: process.version, os: `${os.type()} ${os.release()}`, fps: FPS, base_delay_ms: BASE, jitter_ms: JITTER, change_s: CHANGE, end_s: END, movie_bytes: movie.length, movie_s: seconds, runs };
if (!QUICK) fs.writeFileSync(path.join(here, "result.json"), JSON.stringify(out).replaceAll('{"name"', '\n{"name"') + "\n");
