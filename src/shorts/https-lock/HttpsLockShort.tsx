// "有鎖頭的網站，就能放心嗎？" — Ask why #01, a story Short about what https does and does
// not protect.
// Opener (the result first: 11% know what the lock means) → Ask why (two addresses, both
// with a lock; Chrome took the lock away; http as a postcard) → Pin it down (how https
// protects the way there, and why a fake site has it too) → which address was the fake one
// → summary → end card. The hero plays the viewer's own computer.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see docs/evidence/HttpsLockShort):
// - TLS 1.3: "half of the ingredients" is each side's key share, sent in the clear. The key
//   is made from both, then the certificate is checked, in this order.
// - the certificate also carries a signature that proves the site holds its private key.
// - someone on the way still sees which server you talk to, so captions say 內容.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { clamp, fade, inside, kf, lerp, pop, prog, timeline } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { SummaryList, Tag } from "../../story/cards";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { NUMBER_DROP, OpenerNumber } from "../../story/hero3d/OpenerNumber";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { MonoLabel, Scene } from "../parts";
import { At, Bystander, Certificate, Cross, Envelope, HalfShare, Key, Padlock, Postcard, Shop, TuneIcon } from "./props";

const HTTP = 300; // the postcard; the pin-it-down beats start here on the stage
const PIN = 740;
// The story holds still here while the key point card plays over it.
const KEY_POINT = holdFor(HTTP + 570);
const SUMMARY_AT = 160; // in the last scene

const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 310 + LENS_IN, // two addresses, both with a lock
  stage: HTTP + PIN + KEY_POINT.len, // what https protects
  twist: SUMMARY_AT + 250, // the difference, then the summary
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "twist", "end"] as const, LEN);
export const HTTPS_LOCK_FRAMES = total;
const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S = AT.stage;
const ASK = "// Ask why";
const PIN_LABEL = "// Pin it down";
const hk = (from: number, to: number, text: string): Caption => ({ from: H0 + from, to: H0 + to, label: ASK, text });
const st = (from: number, to: number, text: string): Caption => ({ from: S + from, to: S + to, label: ASK, text });
const pin = (beat: number) => S + KEY_POINT.on(HTTP + beat);
const pn = (from: number, to: number, text: string): Caption => ({ from: pin(from), to: S + KEY_POINT.until(HTTP + to), label: PIN_LABEL, text });
const CAPTIONS: Caption[] = [
  hk(0, 100, "這兩個網址都有「鎖頭」\n哪一個是假的？"),
  hk(100, 205, "鎖頭分不出來\n「假網站」也能有"),
  hk(205, 310, "太多人以為它代表安全\nChrome 2023 年就「換掉」了"),
  st(0, 120, "那 https 在保護什麼？\n沒有它，就像寄「明信片」"),
  st(120, HTTP, "路上每一站都看得到\n還能偷偷「改掉」"),
  pn(0, 100, "有了 https，兩邊先各寄出\n「半份材料」"),
  pn(100, 200, "各自算出「同一把鑰匙」\n鑰匙「沒有」在路上傳過"),
  pn(200, 320, "再檢查對方的「證件」\n上面的網域要一樣"),
  pn(320, 430, "之後的內容都鎖起來\n路上只看到「亂碼」"),
  pn(430, 570, "有人偷改，封口就裂開\n收件人「一看就知道」"),
  pn(570, PIN, "假網站也能申請證件\n證明的是它「自己的網域」"),
  { from: AT.twist, to: AT.twist + SUMMARY_AT, label: PIN_LABEL, text: "所以輸入密碼前\n先看清楚「網域」" },
];

// ---------------------------------------------------------------------------
// The two addresses (first and last scene). Made up for the video; they differ in
// exactly one character, o → 0.
// ---------------------------------------------------------------------------
const FAKE_URL = "https://sh0p.example";
const REAL_URL = "https://shop.example";
const DIFF_AT = 10;
const BARS = [{ url: FAKE_URL, top: 600 }, { url: REAL_URL, top: 850 }];

const AddressBar: React.FC<{ url: string; top: number; typed: number; pulse?: number; tune?: number; mark?: number; wrong?: boolean }> = ({ url, top, typed, pulse = 0, tune = 0, mark = 0, wrong }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, height: 140, boxSizing: "border-box", borderRadius: 70, backgroundColor: COLORS.surface, border: `4px solid ${wrong && mark > 0 ? COLORS.accent : COLORS.border}`, display: "flex", alignItems: "center", padding: "0 48px", gap: 28 }}>
    <div style={{ position: "relative", width: 56, height: 68 }}>
      <div style={{ position: "absolute", opacity: 1 - fade(tune, 0.4, 1), transform: `translateY(${tune * 110}px) rotate(${tune * 40}deg) scale(${1 + pulse * 0.3})` }}><Padlock size={56} /></div>
      {tune > 0 && <div style={{ position: "absolute", top: 8, transform: `scale(${tune})` }}><TuneIcon size={54} /></div>}
    </div>
    <div style={{ fontFamily: FONTS.mono, fontWeight: 500, fontSize: 50, color: COLORS.fg, whiteSpace: "pre" }}>
      {[...url.slice(0, typed)].map((ch, i) => (
        <span key={i} style={i === DIFF_AT && mark > 0 ? { display: "inline-block", color: wrong ? COLORS.onAccent : COLORS.accent, backgroundColor: wrong ? COLORS.accent : undefined, borderRadius: 8, margin: `0 ${8 * mark}px`, transform: `scale(${1 + 0.2 * mark})` } : undefined}>{ch}</span>
      ))}
    </div>
  </div>
);

const HOOK = { type: [6, 34], locks: 112, tune: 222 };
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      {BARS.map((b, i) => (
        <AddressBar
          key={b.url} {...b}
          typed={Math.floor(interpolate(f, HOOK.type, [0, b.url.length], clamp))}
          pulse={Math.sin(fade(f, HOOK.locks + i * 14, HOOK.locks + 24 + i * 14) * Math.PI)}
          tune={prog(f, [HOOK.tune + i * 8, HOOK.tune + 20 + i * 8])}
        />
      ))}
      {inside(f, HOOK.locks, HOOK.tune - 8) && <At x={540} y={1090} scale={pop(f, HOOK.locks)}><Tag text="兩個都有鎖頭" accent size={48} /></At>}
      {f >= HOOK.tune + 24 && <At x={540} y={1090} scale={pop(f, HOOK.tune + 24)} opacity={1 - fade(f, 274, 282)}><Tag text="改成一般的設定圖示" size={48} /></At>}
      <Hero3D
        {...lerp({ x: 540, y: 1490 }, HERO, prog(f, [282, 308]))}
        size={200 + (HERO_SIZE - 200) * prog(f, [282, 308])}
        beats={[[0, "calm"], [LENS_IN + 40, "wonder"], [LENS_IN + HOOK.locks, "worried"], [LENS_IN + HOOK.tune, "alarmed"], [LENS_IN + 276, "calm"]]}
        tricks={[[LENS_IN + 46, LENS_IN + 100, "search"]]}
      />
    </Scene>
  );
};

const MARK = 40;
const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const mark = pop(f, MARK);
  return (
    <Scene duration={LEN.twist + XFADE}>
      {f < SUMMARY_AT + 12 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, SUMMARY_AT, SUMMARY_AT + 12) }}>
          {BARS.map((b) => <AddressBar key={b.url} {...b} typed={b.url.length} tune={1} mark={mark} wrong={b.url === FAKE_URL} />)}
          {f >= MARK + 20 && <At x={540} y={1090} scale={pop(f, MARK + 20)}><Tag text="上面是假的：o 換成了 0" accent size={48} /></At>}
          <Hero3D x={540} y={1490} size={200} beats={[[0, "wonder"], [MARK, "alarmed"], [MARK + 60, "sure"]]} tricks={[[4, MARK, "search"]]} />
        </AbsoluteFill>
      )}
      {f >= SUMMARY_AT && (
        <>
          <SummaryList frame={f - SUMMARY_AT} title="https 保護了什麼？" rows={SUMMARY} until={LEN.twist - BLOCKS_CUT - SUMMARY_AT} />
          <div style={{ position: "absolute", top: 1345, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, SUMMARY_AT + 86, SUMMARY_AT + 98) }}>
            11% 來自 Google 2021 年的研究。網址是示意，連線過程以 TLS 1.3 簡化。
          </div>
        </>
      )}
    </Scene>
  );
};
const SUMMARY = [
  { title: "路上的人「看不懂」", detail: "內容只看到亂碼" },
  { title: "偷改會「被發現」", detail: "封口裂開，收件人就不收" },
  { title: "連到的是「這個網域」", detail: "證件上寫的要一樣" },
  { title: "是不是好人，「它不管」", detail: "假網站也能有 https" },
];

// ---------------------------------------------------------------------------
// The stage: hero at the top, shop at the bottom, three bystanders on the route.
// ---------------------------------------------------------------------------
const HERO = { x: 540, y: 622 };
const HERO_SIZE = 120;
const SHOP = { x: 540, y: 1460 };
const ROUTE = [[540, 780], [420, 935], [660, 1095], [420, 1255], [540, 1370]];
const SPOTS = [
  { x: 175, y: 935, label: "咖啡廳 Wi-Fi" },
  { x: 905, y: 1095, label: "網路業者" },
  { x: 175, y: 1255, label: "路由器" },
];
const CA = { x: 905, y: 1470 };
const at = (pos: number) => {
  const i = Math.max(0, Math.min(ROUTE.length - 2, Math.floor(pos)));
  const t = Math.max(0, Math.min(1, pos - i));
  return { x: ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * t, y: ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * t };
};
const ROUTE_D = ROUTE.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

// H: from the start of the stage. B: from the start of the pin-it-down part.
const H = {
  cardIn: 26,
  card: [[40, 0], [70, 1], [100, 1], [125, 2], [155, 2], [180, 3], [245, 3], [268, 4]] as [number, number][],
  peek: 180, edit: 205, shock: 268,
};
const B = {
  sharesIn: 8, shares: [22, 92], // both halves cross on the way
  keys: 108, glow: [112, 180],
  certIn: 206, cert: [214, 256], check: [262, 312],
  env: [330, 420],
  tamperIn: 432, tamperTo: [438, 482], tamper: [488, 514], tamperOn: [516, 540], reject: 542, tamperOut: [556, 570],
  swap: 578, // another shop opens, with a real certificate of its own
  stamp: 606, ownCert: 622, note: 650,
};
const HERO_KEY = { x: HERO.x + 235, y: HERO.y };
const SHOP_KEY = { x: SHOP.x - 250, y: SHOP.y };
const MOODS: [number, Mood][] = [
  [0, "plain"], [H.shock, "alarmed"], [HTTP, "calm"], [HTTP + B.keys, "happy"], [HTTP + B.certIn, "calm"], [HTTP + B.check[1], "happy"],
  [HTTP + B.tamper[0], "worried"], [HTTP + B.reject, "sure"], [HTTP + B.swap, "wonder"], [HTTP + B.ownCert, "alarmed"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const L = KEY_POINT.beatAt(frame);
  const R = L - HTTP;
  const r = (a: number, b: number) => R >= a && R < b;
  const cardPos = kf(L, H.card);
  const cardOn = L >= H.cardIn && L < H.shock + 17;
  const down = kf(R, [[B.shares[0], 0], [B.shares[1], 4]]);
  const certPos = kf(R, [[B.cert[0], 4], [B.cert[1], 0]]);
  const envPos = kf(R, [[B.env[0], 0], [B.env[1], 4]]);
  const tamperPos = kf(R, [[B.tamperTo[0], 0], [B.tamperTo[1], 3], [B.tamperOn[0], 3], [B.tamperOn[1], 4]]);
  const broken = fade(R, B.tamper[1] - 12, B.tamper[1]);
  const shake = r(B.tamper[0], B.tamper[1]) ? Math.sin(R * 1.9) * 10 : 0;
  const glow = Math.sin(fade(R, B.glow[0], B.glow[1]) * Math.PI);
  const out = fade(R, B.tamperOut[0], B.tamperOut[1]);
  const swap = fade(R, B.swap, B.swap + 8) - fade(R, B.swap + 8, B.swap + 16);
  const fake = R >= B.swap + 8;

  // What passes by, for the bystanders' faces.
  const passing: { x: number; y: number; open: boolean }[] = [
    ...(cardOn && L >= H.card[0][0] ? [{ ...at(cardPos), open: true }] : []),
    ...(r(B.shares[0], B.shares[1]) ? [{ ...at(down), open: false }, { ...at(4 - down), open: false }] : []),
    ...(r(B.cert[0], B.cert[1]) ? [{ ...at(certPos), open: false }] : []),
    ...(r(B.env[0], B.env[1]) ? [{ ...at(envPos), open: false }] : []),
    ...(r(B.tamperTo[0], B.tamperOn[1]) ? [{ ...at(tamperPos), open: false }] : []),
  ];
  const face = (i: number) => {
    if (i === 2 && (inside(L, H.edit - 6, H.shock) || r(B.tamperTo[1] - 6, B.tamperOn[0]))) return "(｀∀´)Ψ";
    const near = passing.find((p) => Math.abs(p.y - SPOTS[i].y) < 80);
    return near ? (near.open ? "(°o°)" : "(・_・;)") : "(・_・)";
  };
  const look = (i: number) => {
    const near = passing.find((p) => Math.abs(p.y - SPOTS[i].y) < 120);
    return near ? Math.sign(near.x - SPOTS[i].x) * 12 : 0;
  };

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path
          d={`M${HERO.x} ${HERO.y + 60} L${ROUTE_D.slice(1)} L${SHOP.x} ${SHOP.y - 80}`}
          fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={4} strokeDasharray="2 18" strokeLinecap="round"
          style={{ clipPath: `inset(0 0 ${(1 - fade(L, 0, 24)) * 100}% 0)` }}
        />
      </svg>
      {SPOTS.map((s, i) => (
        <div key={s.label} style={{ opacity: pop(L, 4 + i * 5) }}><Bystander x={s.x} y={s.y} label={s.label} face={face(i)} faceX={look(i)} /></div>
      ))}
      <div style={{ opacity: fade(L, 16, 26) * (1 - swap) }}><Shop x={SHOP.x} y={SHOP.y} name={fake ? "sh0p.example" : "shop.example"} /></div>
      {R >= B.swap && (
        <div style={{ opacity: pop(R, B.swap) }}>
          <Bystander x={CA.x} y={CA.y} label="發證件的機構" face="(・ω・)" scale={1 + 0.15 * (fade(R, B.stamp - 4, B.stamp) - fade(R, B.stamp, B.stamp + 8))} />
        </div>
      )}
      <Hero3D
        {...HERO}
        size={HERO_SIZE}
        beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)}
        tricks={[[HTTP + B.check[0], HTTP + B.check[1], "search"]]}
        opacity={KEY_POINT.heroOpacity(frame)}
      />

      {cardOn && (
        <At {...at(cardPos)} scale={pop(L, H.cardIn) * (1 - fade(L, H.shock, H.shock + 17) * 0.6)} opacity={1 - fade(L, H.shock + 5, H.shock + 17)}>
          <Postcard edit={fade(L, H.edit, H.edit + 18)} />
        </At>
      )}

      {/* each side sends its half; the key is made at both ends */}
      {r(B.sharesIn, B.shares[1] + 10) && [down, 4 - down].map((p, i) => (
        <At key={i} {...at(p)} scale={pop(R, B.sharesIn) * (1 - 0.6 * fade(R, B.shares[1], B.shares[1] + 10))} opacity={1 - fade(R, B.shares[1], B.shares[1] + 10)}><HalfShare right={i === 1} /></At>
      ))}
      {r(B.keys, B.swap) && [HERO_KEY, SHOP_KEY].map((p, i) => <At key={i} {...p} scale={pop(R, B.keys)}><Key glow={glow} /></At>)}
      {r(B.keys + 10, B.certIn - 6) && <At x={540} y={1095} scale={pop(R, B.keys + 10)}><Tag text="路上沒有鑰匙" accent size={48} /></At>}

      {r(B.certIn, B.check[1] + 8) && (
        <At {...at(certPos)} scale={pop(R, B.certIn)} opacity={1 - fade(R, B.check[1], B.check[1] + 8)}>
          <Certificate name="shop.example" ok={R >= B.check[0] + 20 ? pop(R, B.check[0] + 20) : 0} />
        </At>
      )}

      {r(B.env[0] - 5, B.env[1] + 14) && (
        <At {...at(envPos)} scale={pop(R, B.env[0] - 5) * (1 - fade(R, B.env[1], B.env[1] + 13) * 0.6)} opacity={1 - fade(R, B.env[1] + 3, B.env[1] + 13)}><Envelope /></At>
      )}
      {r(B.tamperIn, B.tamperOut[1]) && (
        <At x={at(tamperPos).x + shake} y={at(tamperPos).y + out * 80} scale={pop(R, B.tamperIn)} opacity={1 - out} rotate={out * 14}>
          <div style={{ position: "relative" }}>
            <Envelope broken={broken} text={broken > 0.5 ? "x9#Qf2@ZZ!%" : undefined} />
            {R >= B.reject && <div style={{ position: "absolute", left: 100, top: 39, transform: `scale(${pop(R, B.reject)})` }}><Cross size={90} color={COLORS.accent} /></div>}
          </div>
        </At>
      )}

      {R >= B.ownCert && (
        <At {...lerp({ x: CA.x, y: CA.y - 120 }, { x: 540, y: 1270 }, prog(R, [B.ownCert, B.ownCert + 18]))} scale={pop(R, B.ownCert)}><Certificate name="sh0p.example" ok={1} /></At>
      )}
      {R >= B.note && <At x={540} y={1095} scale={pop(R, B.note)}><Tag text="證件是真的，店是假的" accent size={48} /></At>}

      <KeyPoint hold={KEY_POINT} text={"https 保護「這條路」\n不保證「對方是好人」"} act="warn" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "alert.wav", at: NUMBER_DROP + 4, volume: 0.35 },
  { file: "pop.wav", at: H0 + HOOK.locks, volume: 0.4 },
  { file: "pop.wav", at: H0 + HOOK.locks + 14, volume: 0.4 },
  { file: "click.wav", at: H0 + HOOK.tune + 14, volume: 0.6 },
  { file: "pop.wav", at: S + H.cardIn, volume: 0.4 },
  { file: "alert.wav", at: S + H.edit, volume: 0.4 },
  { file: "pop.wav", at: pin(B.sharesIn), volume: 0.35 },
  { file: "confirm.wav", at: pin(B.keys), volume: 0.45 },
  { file: "pop.wav", at: pin(B.certIn), volume: 0.35 },
  { file: "confirm.wav", at: pin(B.check[0] + 20), volume: 0.4 },
  { file: "click.wav", at: pin(B.env[0] - 5), volume: 0.6 },
  { file: "alert.wav", at: pin(B.reject), volume: 0.4 },
  { file: "click.wav", at: pin(B.stamp), volume: 0.6 },
  { file: "alert.wav", at: pin(B.note), volume: 0.35 },
  { file: "alert.wav", at: AT.twist + MARK, volume: 0.35 },
  { file: "success.wav", at: AT.twist + SUMMARY_AT + 10, volume: 0.4 },
];

export const HttpsLockShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: pin(0), end: AT.end }}
    captions={CAPTIONS}
    music="https-lock-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={1} title={"看到鎖頭就放心？\n大多數人都「想錯了意思」"} />
      <OpenerNumber from={100} to={11} unit="%" what="的人懂它的意思" note="Google 研究，2021" />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage + XFADE}>
      <Scene duration={LEN.stage + XFADE}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.twist} durationInFrames={LEN.twist}>
      <Twist />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="有 https，也要看網域"
        titleSize={80}
        subtitle="你上次輸入密碼前，看過網址嗎？"
        chips={["看不懂", "偷改會發現", "不保證好人"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
