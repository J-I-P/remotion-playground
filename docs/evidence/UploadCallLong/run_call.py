#!/usr/bin/env python3
"""UploadCallLong 實驗 A：真的瀏覽器視訊走過會排隊的路，畫面會停住，還是只是慢半拍？

用法：sudo python3 docs/evidence/UploadCallLong/run_call.py [--quick] [--round N]
需要 Linux、root、iproute2、/dev/net/tun、google-chrome。只動自己建立的 network namespace。
一輪約 5 分鐘。--quick 時間縮短，結果寫到 call/quick/，只確認能跑，不能當證據。

做法：
  - 同一頁裡兩個 WebRTC 連線，A 送畫面和聲音，B 收。A、B 之間的封包由本程式接走，
    送進 run_experiment.py 的那條路（10 Mbps，單程 20 毫秒，隊伍滿了就丟），再交給另一邊。
  - 回程（B 給 A 的收訊回報）也晚 20 毫秒，不限速、不丟。
  - 上傳是 Linux 核心真正的 TCP（CUBIC），UPLOAD_AT 秒開始，UPLOAD_END 秒停止，和視訊排同一個路口。
  - 畫面 640x360、每秒 30 張，會動、有紋理，最上面有編號條。B 每次換畫面就讀編號，同一個時鐘算晚了多久。
  - 送多快、降不降畫質、手邊留多少，全部用瀏覽器的預設值。

設定（輪流跑，全部輸出，不挑結果）：
  quiet   : 沒有人上傳，隊伍上限 500 個
  main100 : 有人上傳，一條隊伍，最多 100 個封包
  long500 : 有人上傳，一條隊伍，最多 500 個封包（片中的例子）
  split500: 同 long500，但視訊和上傳各排一條，輪流放行

事先決定的判斷（跑之前寫好，看到結果後不改）：
  停住    ：上傳期間，同一張畫面停 500 毫秒以上。超過一半的輪數發生，而 quiet 沒有，才說「會停住」。
  慢半拍  ：上傳穩定後（SETTLED 之後），畫面比拍的時候晚的中位數超過 400 毫秒（ITU-T G.114 的上限）。
  畫質    ：上傳穩定後收到的視訊速率、畫面高度、每秒張數，和 quiet 同一段時間比。只描述，不設門檻。
  聲音    ：被補上的聲音比例（concealedSamples）。只描述，不設門檻。
"""
import http.server, json, os, platform, shutil, socket, statistics, struct, subprocess, sys, tempfile, threading, time
from urllib.parse import parse_qs, urlparse

import run_experiment as base

QUICK = base.QUICK
ROUND = int(sys.argv[sys.argv.index("--round") + 1]) if "--round" in sys.argv else 1
OUT = os.path.join(base.OUT, "call", *(["quick"] if QUICK else []))
base.UPLOAD_AT, base.UPLOAD_END, base.TOTAL = (6.0, 14.0, 18.0) if QUICK else (15.0, 45.0, 55.0)
base.SETTLED = base.UPLOAD_AT + (4.0 if QUICK else 10.0)
SETUPS = {"quiet": (False, 500, False), "main100": (True, 100, False), "long500": (True, 500, False), "split500": (True, 500, True)}
FREEZE, LATE = 500, 400  # 毫秒

PAGE = """<!doctype html><meta charset=utf-8><link rel=icon href="data:,"><video id=v muted playsinline autoplay width=640 height=360></video><script>
const W=640,H=360,BITS=12,BAR=60,v=document.getElementById("v"),END=%END%*1000;
const canvas=(w=W,h=H)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const eye=canvas(W,H).getContext("2d",{willReadFrequently:true});
const read=()=>{eye.drawImage(v,0,0,W,H);const w=W/BITS;let n=0;for(let i=0;i<BITS;i++)if(eye.getImageData(i*w+w/2,BAR/2,1,1).data[0]>127)n|=1<<i;return n};
const tex=canvas(900,560);{const x=tex.getContext("2d");let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<9000;i++){x.fillStyle=`hsl(${r()*360} 40% ${20+r()*60}%)`;x.fillRect(r()*900,r()*560,4+r()*26,4+r()*26)}}
const draw=(x,n)=>{const t=n/30;x.drawImage(tex,-130-120*Math.sin(t*.9),-100-90*Math.cos(t*.7));x.fillStyle="#c98";x.beginPath();x.ellipse(320+60*Math.sin(t*1.3),220+15*Math.sin(t*3),80,110,0,0,7);x.fill();
 for(let i=0;i<BITS;i++){x.fillStyle=(n>>i)&1?"#fff":"#000";x.fillRect(i*W/BITS,0,W/BITS+1,BAR)}};
const get=q=>fetch(q).then(r=>r.json());
const local=pc=>new Promise(ok=>{pc.onicecandidate=({candidate:c})=>{if(c&&c.protocol==="udp"&&/^[0-9.]+$/.test(c.address))ok(c)}});
const moved=(c,port)=>{const p=c.candidate.split(" ");p[5]=String(port);return{candidate:p.join(" "),sdpMid:c.sdpMid,sdpMLineIndex:c.sdpMLineIndex}};
const bare=d=>({type:d.type,sdp:d.sdp.split("\\r\\n").filter(l=>!l.startsWith("a=candidate")).join("\\r\\n")});
const pick=async pc=>{const o={};for(const s of (await pc.getStats()).values())if(/^(in|out)bound-rtp$/.test(s.type))o[s.kind]=s;return o};
(async()=>{
 const c=canvas(),x=c.getContext("2d"),drawn=[],shown=[],stats=[];let n=0;
 const tick=()=>{n++;draw(x,n);drawn.push([performance.now(),n])};tick();setInterval(tick,1000/30);
 const ac=new AudioContext(),osc=ac.createOscillator(),vol=ac.createGain(),dst=ac.createMediaStreamDestination(),lfo=ac.createOscillator();
 osc.frequency.value=220;lfo.frequency.value=3;vol.gain.value=.4;lfo.connect(vol.gain);osc.connect(vol).connect(dst);osc.start();lfo.start();
 const a=new RTCPeerConnection(),b=new RTCPeerConnection(),out=new MediaStream([...c.captureStream(30).getTracks(),...dst.stream.getTracks()]);
 out.getTracks().forEach(t=>a.addTrack(t,out));
 b.ontrack=e=>{v.srcObject=e.streams[0];v.play()};
 const f=()=>{shown.push([performance.now(),read()]);v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f);
 const ca=local(a),cb=local(b);
 await a.setLocalDescription();await b.setRemoteDescription(bare(a.localDescription));
 await b.setLocalDescription();await a.setRemoteDescription(bare(b.localDescription));
 const [pa,pb]=[await ca,await cb],r=await get(`/relay?a=${pa.port}&b=${pb.port}&ha=${pa.address}&hb=${pb.address}`);
 await a.addIceCandidate(moved(pb,r.toB));await b.addIceCandidate(moved(pa,r.toA));
 for(let i=0;i<800&&!shown.length;i++)await sleep(25);
 if(!shown.length)throw new Error("no picture "+a.iceConnectionState+" "+b.iceConnectionState);
 const t0=performance.now();await get("/start");
 while(performance.now()-t0<END){
  const [i,o]=[await pick(b),await pick(a)],V=i.video||{},A=i.audio||{},S=o.video||{};
  stats.push([performance.now()-t0,V.bytesReceived,V.frameHeight,V.framesDecoded,V.freezeCount,V.totalFreezesDuration,V.jitterBufferDelay,V.jitterBufferEmittedCount,V.packetsLost,A.totalSamplesReceived,A.concealedSamples,A.silentConcealedSamples,A.jitterBufferDelay,A.jitterBufferEmittedCount,S.qualityLimitationReason,S.targetBitrate]);
  await sleep(250);
 }
 return{t0,drawn,shown,stats,agent:navigator.userAgent,codec:a.localDescription.sdp.match(/a=rtpmap:\\d+ (VP8|VP9|AV1|H264)/)?.[1]};
})().then(d=>d,e=>({error:String(e&&e.stack||e)})).then(d=>fetch("/done",{method:"POST",body:JSON.stringify(d)}));
</script>""".replace("%END%", str(base.TOTAL))


class Call:
    """接走 A、B 的封包，經過那條路，再交給另一邊。"""

    def __init__(self, road, listener, vtx, vrx, upload):
        self.road, self.listener, self.vtx, self.vrx, self.upload = road, listener, vtx, vrx, upload
        self.done, self.stop = threading.Event(), threading.Event()
        self.t0, self.data, self.packets, self.got, self.errors, self.threads = None, None, [], [], [], []

    def go(self, fn, *a):
        def run():
            try:
                fn(*a)
            except BaseException as e:
                if not self.stop.is_set():
                    self.errors.append(e)
        t = threading.Thread(target=run, daemon=True)
        t.start()
        self.threads.append(t)

    def relay(self, q):
        a, b = (q["ha"][0], int(q["a"][0])), (q["hb"][0], int(q["b"][0]))
        self.toB, self.toA = base.bound(socket.SOCK_DGRAM, (a[0], 0)), base.bound(socket.SOCK_DGRAM, (b[0], 0))
        for s in (self.toB, self.toA, self.vtx, self.vrx):
            s.settimeout(0.2)

        def pump(src, send):
            while not self.stop.is_set():
                try:
                    data, who = src.recvfrom(2048)
                except socket.timeout:
                    continue
                send(data, who)

        def enter(data, who):  # A 寄出，進到路口
            if who[1] == a[1]:
                self.packets.append([time.monotonic(), len(data), None])
                self.vtx.sendto(struct.pack("!I", len(self.packets) - 1) + data, (base.DST, base.UDP_PORT))

        def leave(data, who):  # 走完那條路，交給 B
            i = struct.unpack_from("!I", data)[0]
            if i < len(self.packets):
                self.packets[i][2] = time.monotonic()
                self.toA.sendto(data[4:], b)

        self.go(pump, self.toB, enter)
        self.go(pump, self.vrx, leave)
        self.go(pump, self.toA, lambda d, who: who[1] == b[1] and self.vrx.sendto(d, (base.SRC, base.UDP_PORT)))
        self.go(pump, self.vtx, lambda d, who: self.toB.sendto(d, a))
        return {"toB": self.toB.getsockname()[1], "toA": self.toA.getsockname()[1]}

    def start(self):
        self.t0 = time.monotonic()
        if self.upload:
            self.go(base.upload, self.listener, self.t0, base.RATE, None, self.got)
        return {}

    def close(self):
        self.stop.set()
        for t in self.threads:
            t.join(3)
        for s in (getattr(self, "toB", None), getattr(self, "toA", None)):
            if s:
                s.close()


def site(box):
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def reply(self, body, kind):
            self.send_response(200)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            u = urlparse(self.path)
            if u.path == "/":
                return self.reply(PAGE.encode(), "text/html; charset=utf-8")
            out = box["call"].relay(parse_qs(u.query)) if u.path == "/relay" else box["call"].start() if u.path == "/start" else {}
            self.reply(json.dumps(out).encode(), "application/json")

        def do_POST(self):
            box["call"].data = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            self.reply(b"{}", "application/json")
            box["call"].done.set()

    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def browse(url, call):
    user = os.environ.get("SUDO_USER", "nobody")
    home = tempfile.mkdtemp(prefix="upload-call-")
    shutil.chown(home, user)
    log = open(os.path.join(home, "log"), "w+")
    p = subprocess.Popen(["sudo", "-u", user, "env", f"HOME={home}", "google-chrome", "--headless=new", f"--user-data-dir={home}/profile", "--no-first-run",
                          "--allow-loopback-in-peer-connection", "--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required", url],
                         stdout=log, stderr=log, start_new_session=True)
    try:
        if not call.done.wait(base.TOTAL + 60):
            log.seek(0)
            raise RuntimeError("瀏覽器沒有回報\n" + log.read()[-3000:])
    finally:
        subprocess.run(["pkill", "-f", home], capture_output=True)
        p.wait(10)
        shutil.rmtree(home, ignore_errors=True)


def mid(a):
    return round(statistics.median(a), 1) if a else None


def digest(call, queue):
    d, t0 = call.data, call.data["t0"]
    born = {n % 4096: t - t0 for t, n in d["drawn"]}
    frames, bad = [], 0  # [換成這張的時間, 編號, 晚了多久]
    for t, n in d["shown"]:
        t -= t0
        late = t - born[n] if n in born else -1
        if not 0 <= late < 10_000 or (frames and n < frames[-1][1]):
            bad += 1  # 編號讀錯
        elif not frames or n != frames[-1][1]:
            frames.append([t, n, late])
    end = base.TOTAL * 1000
    holds = [(f[0], (frames[i + 1][0] if i + 1 < len(frames) else end) - f[0]) for i, f in enumerate(frames)]
    up, settled, stop = base.UPLOAD_AT * 1000, base.SETTLED * 1000, base.UPLOAD_END * 1000

    def part(a, b):
        near = lambda t: min(d["stats"], key=lambda s: abs(s[0] - t))
        p, q = near(a), near(b)
        hold = [min(t + h, b) - max(t, a) if t < a else h for t, h in holds if t < b and t + h > a]
        less = lambda i: (q[i] or 0) - (p[i] or 0)
        ms = [(z - x) * 1000 for x, _, z in call.packets if z and a <= (x - call.t0) * 1000 < b]
        n = sum(a <= (x - call.t0) * 1000 < b for x, _, _ in call.packets)
        return {"longest_hold_ms": round(max(hold, default=0)), "holds_over_500": sum(h >= FREEZE for h in hold), "holds_over_200": sum(h >= 200 for h in hold),
                "late_median_ms": mid([f[2] for f in frames if a <= f[0] < b]), "late_max_ms": round(max((f[2] for f in frames if a <= f[0] < b), default=0)),
                "fps": round(sum(a <= f[0] < b for f in frames) / (b - a) * 1000, 1), "kbps": round(less(1) * 8 / (q[0] - p[0])), "height_end": q[2],
                "chrome_freezes": less(4), "chrome_freeze_s": round(less(5), 2), "video_buffer_ms": round(less(6) / less(7) * 1000) if less(7) else None,
                "audio_concealed_pct": round(less(10) / less(9) * 100, 1) if less(9) else None, "audio_buffer_ms": round(less(12) / less(13) * 1000) if less(13) else None,
                "packet_median_ms": mid(ms), "packet_max_ms": round(max(ms), 1) if ms else None, "packets": n, "packets_lost": n - len(ms)}

    took = [n for at, n in call.got if base.SETTLED <= at < base.UPLOAD_END]
    return {"before": part(5000 if not QUICK else 2000, up), "upload_all": part(up, stop), "upload_settled": part(settled, stop), "after": part(stop, end),
            "upload_mbps_settled": round(sum(took) * 8 / (base.UPLOAD_END - base.SETTLED) / 1e6, 2), "misread": bad}, frames


def main():
    os.makedirs(OUT, exist_ok=True)
    fds, stop, relay, result, box, agent = {}, threading.Event(), None, {}, {}, None
    server = site(box)
    try:
        for k, (ns, me, peer) in base.NS.items():
            base.sh(f"ip netns add {ns}")
            fds[k] = base.in_ns(ns, base.tun)
            base.sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
            base.sh(f"ip -n {ns} link set tun0 mtu 1500 txqueuelen 1000 up")
            base.sh(f"ip netns exec {ns} sysctl -w net.ipv4.tcp_ecn=0")
        base.sh(f"ip netns exec {base.NS['tx'][0]} sysctl -w net.ipv4.tcp_no_metrics_save=1")
        road = base.Road(fds["tx"], fds["rx"])
        relay = threading.Thread(target=road.run, args=(stop,), daemon=True)
        relay.start()
        rx, tx = base.NS["rx"][0], base.NS["tx"][0]
        listener = base.in_ns(rx, base.bound, socket.SOCK_STREAM, (base.DST, base.TCP_PORT))
        listener.listen()
        listener.settimeout(10)
        vrx = base.in_ns(rx, base.bound, socket.SOCK_DGRAM, (base.DST, base.UDP_PORT))
        vtx = base.in_ns(tx, base.bound, socket.SOCK_DGRAM, (base.SRC, base.UDP_PORT))
        for name, (upload, limit, split) in SETUPS.items():
            road.queue = queue = base.Queue(base.RATE, limit, split)
            box["call"] = call = Call(road, listener, vtx, vrx, upload)
            try:
                browse(f"http://127.0.0.1:{server.server_address[1]}/", call)
            finally:
                call.close()
            if call.errors or road.error or "error" in call.data:
                raise RuntimeError(call.data.get("error") or call.errors or road.error)
            agent = call.data["agent"]
            result[name], frames = digest(call, queue)
            base.save(OUT, f"frames_{name}_{ROUND}.csv", ["shown_ms", "n", "late_ms"], [(round(t), n, round(l)) for t, n, l in frames])
            base.save(OUT, f"packets_{name}_{ROUND}.csv", ["sent_s", "bytes", "one_way_ms"],
                      [(f"{x - call.t0:.4f}", n, "" if z is None else f"{(z - x) * 1000:.1f}") for x, n, z in call.packets])
            base.save(OUT, f"stats_{name}_{ROUND}.csv", ["ms", "bytes", "height", "decoded", "freezes", "freeze_s", "v_buffer_s", "v_emitted", "v_lost", "a_samples",
                                                         "a_concealed", "a_silent_concealed", "a_buffer_s", "a_emitted", "limited_by", "target_bps"], call.data["stats"])
            print(ROUND, name, json.dumps(result[name]), flush=True)
            time.sleep(1)
    finally:
        stop.set()
        if relay:
            relay.join(1)
        for ns, *_ in base.NS.values():
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
    summary = {"quick": QUICK, "round": ROUND, "rate_bps": base.RATE, "one_way_delay_ms": base.DELAY * 1000, "upload_at_s": base.UPLOAD_AT, "upload_end_s": base.UPLOAD_END,
               "settled_s": base.SETTLED, "total_s": base.TOTAL, "setups": result, "browser": agent, "kernel": platform.release(), "python": platform.python_version()}
    with open(os.path.join(OUT, f"result_{ROUND}.json"), "w") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
        f.write("\n")


if __name__ == "__main__":
    main()
