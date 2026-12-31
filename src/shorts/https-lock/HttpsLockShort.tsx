// "為什麼網址前面有 https，鎖頭到底在鎖什麼？" — a story Short.
// Ask why (the lock, then http as a postcard) → Pin it down (the classic
// TLS 1.2 RSA key exchange as a story: certificate, a secret sent in a locked
// box, both sides turning it into the session key, sealed letters) → Build it
// (look at a real connection with curl -v) → one warning → end card.
// The hero plays the viewer's own computer, so captions say 電腦 and never
// give him a name.
//
// Nothing slides in as a sticker: every object moves because something in
// the story sends it somewhere, along the one route between the hero and
// the shop. All timing is in frames at 30fps.
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { clamp, fade, kf, lerp, pop, prog, timeline } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";
import { At, Box, Bystander, Cross, Envelope, Key, Padlock, Postcard, Secret, Shop } from "./props";

export const FPS = 30;

const HTTP = 450; // length of the http scene; the pin-it-down beats start here on the stage
// The story holds still here, once both sides have the key, while the key
// point card plays over it.
const KEY_POINT = holdFor(HTTP + 855);

// Scene lengths. Each scene starts where the previous one ends.
const LEN = {
  intro: HERO_OPENER_FRAMES, // channel opener: the dot + this episode's question
  hook: 270 + LENS_IN, // the lock in the address bar: what is it locking?
  http: HTTP, // http = a postcard everyone on the way can read and edit
  pin: 1580 + KEY_POINT.len, // how https locks it, then the three things the lock means
  build: 330, // curl -v: the same steps, for real
  twist: 240, // phishing sites have the lock too
  end: 180,
};
const ORDER = ["intro", "hook", "http", "pin", "build", "twist", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const HTTPS_LOCK_FRAMES = total;

const XFADE = 10;
// ---------------------------------------------------------------------------
// Captions: one line of story at a time, at the top of the frame.
// Words in 「」 are the ones to remember, so they are orange.
// ---------------------------------------------------------------------------

const S = AT.http;
// Pin-it-down beat → frame of the video. `until` is for things that end there.
const pin = (beat: number) => S + KEY_POINT.on(HTTP + beat);
const pinUntil = (beat: number) => S + KEY_POINT.until(HTTP + beat);
const H0 = AT.hook + LENS_IN;
// The key-exchange story is the classic TLS 1.2 RSA one; say so on screen.
const RSA = "// 經典示例｜TLS 1.2 的 RSA 金鑰交換";
const CAPTIONS: Caption[] = [
  { from: H0, to: H0 + 125, label: "// Ask why", text: "每天都看到它\n但它到底在保護什麼？" },
  { from: H0 + 125, to: H0 + 190, label: "// Ask why", text: "https 的「s」\n就是 Secure：有上鎖" },
  { from: H0 + 190, to: AT.http, label: "// Ask why", text: "少了 s 的 http\n就是「沒有鎖」" },
  { from: S, to: S + 110, label: "// Ask why · 先看沒有鎖的 http", text: "沒有鎖的 http\n就像寄一張「明信片」" },
  { from: S + 110, to: S + 280, label: "// Ask why · 先看沒有鎖的 http", text: "路上經過的每一站\n都看得到內容" },
  { from: S + 280, to: pinUntil(0), label: "// Ask why · 先看沒有鎖的 http", text: "甚至可以\n偷偷「改掉」再送出去" },
  { from: pin(0), to: pinUntil(120), label: RSA, text: "那就上鎖吧。\n可是，鑰匙要怎麼交給對方？" },
  { from: pin(120), to: pinUntil(215), label: RSA, text: "商店先把自己的鎖，拿去給\n「憑證機構」蓋章" },
  { from: pin(215), to: pinUntil(330), label: RSA, text: "這把蓋了章的鎖，就叫「憑證」\n印章是憑證機構的「簽名」" },
  { from: pin(330), to: pinUntil(420), label: RSA, text: "鎖寄到了，電腦檢查憑證\n看網址上的「網域」對不對" },
  { from: pin(420), to: pinUntil(525), label: RSA, text: "電腦準備一個「隨機秘密」\n放進盒子，用商店的鎖扣上" },
  { from: pin(525), to: pinUntil(640), label: RSA, text: "盒子寄回去：這把鎖誰都能扣上\n但「只有商店」有鑰匙打開" },
  { from: pin(640), to: pinUntil(765), label: RSA, text: "商店打開盒子，拿到同一份秘密\n雙方用它各自產生「通訊金鑰」" },
  { from: pin(765), to: pinUntil(855), label: "// 補充 · 以上是 TLS 1.2 的經典做法", text: "現在常用的 TLS 1.3\n已改用「其他方式」建立共同秘密" },
  { from: pin(855), to: pinUntil(990), label: "// Pin it down", text: "之後每封信都用它鎖起來、封好\n路上只看到「亂碼」" },
  { from: pin(990), to: pinUntil(1090), label: "// Pin it down", text: "如果路由器\n偷改這封信呢？" },
  { from: pin(1090), to: pinUntil(1175), label: "// Pin it down", text: "信被動過，封口就裂開\n商店一看就知道「被改過」，丟掉" },
  { from: pin(1175), to: pinUntil(1260), label: "// Pin it down", text: "那如果有人假冒商店\n寄自己的鎖來？" },
  { from: pin(1260), to: pinUntil(1350), label: "// Pin it down", text: "鎖上沒有憑證機構的「印章」\n電腦就不收" },
  { from: AT.build, to: AT.build + 130, label: "// Build it", text: "自己試試，在終端機輸入\ncurl -v https://example.com" },
  { from: AT.build + 130, to: AT.twist, label: "// Build it", text: "看這次連線用哪個「TLS 版本」\n憑證有沒有「驗證通過」" },
  { from: AT.twist, to: AT.twist + 115, label: "// 最後提醒 · 網址為示意", text: "但注意：\n釣魚網站「一樣有鎖頭」" },
  { from: AT.twist + 115, to: AT.end, label: "// 最後提醒 · 網址為示意", text: "鎖頭不保證「對方是好人」\n點進去前，先核對「網域」" },
];

// ---------------------------------------------------------------------------
// Address bar (hook and twist)
// ---------------------------------------------------------------------------
const AddressBar: React.FC<{
  url: string;
  typed: number; // characters shown
  lockPulse: number; // 0..1
  mark?: { start: number; end: number; t: number }; // underline a typo
  insecure?: boolean; // http: no lock, the browser's "不安全" warning instead
  top?: number;
}> = ({ url, typed, lockPulse, mark, insecure = false, top = 780 }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      right: 70,
      top,
      height: 140,
      borderRadius: 70,
      backgroundColor: COLORS.surface,
      border: `3px solid ${COLORS.border}`,
      display: "flex",
      alignItems: "center",
      padding: "0 48px",
      gap: 28,
    }}
  >
    <div
      style={{
        transform: `scale(${1 + lockPulse * 0.25})`,
        filter: lockPulse
          ? `drop-shadow(0 0 ${24 * lockPulse}px ${COLORS.accent})`
          : "",
      }}
    >
      {insecure ? (
        <div
          style={{
            padding: "6px 18px",
            borderRadius: 30,
            border: `2px solid ${COLORS.muted}`,
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: 30,
            color: COLORS.muted,
            whiteSpace: "nowrap",
          }}
        >
          ⚠ 不安全
        </div>
      ) : (
        <Padlock size={56} />
      )}
    </div>
    <div
      style={{
        fontFamily: FONTS.mono,
        fontWeight: 500,
        fontSize: 44,
        color: COLORS.fg,
        whiteSpace: "pre",
      }}
    >
      {url
        .slice(0, typed)
        .split("")
        .map((ch, i) => {
          const marked = mark && i >= mark.start && i < mark.end && mark.t > 0;
          return (
            <span
              key={i}
              style={{
                color: marked ? COLORS.accent : undefined,
                borderBottom: marked
                  ? `6px solid ${COLORS.accent}`
                  : "6px solid transparent",
              }}
            >
              {ch}
            </span>
          );
        })}
    </div>
  </div>
);

// Hook beats: the lock, then what the "s" in https means, then what
// happens without it.
const HOOK = { markS: 130, tagS: 138, dropS: 190, warn: 196 };

const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const dropped = f >= HOOK.dropS;
  const url = dropped ? "http://shop.example" : "https://shop.example";
  const typed = dropped
    ? url.length
    : Math.floor(interpolate(f, [8, 38], [0, url.length], clamp));
  const pulse = Math.sin(fade(f, 48, 78) * Math.PI);
  const sTag = pop(f, HOOK.tagS) * (1 - fade(f, HOOK.dropS - 6, HOOK.dropS));
  const noLockTag = pop(f, HOOK.warn + 6);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <AddressBar
        url={url}
        typed={typed}
        lockPulse={dropped ? 0 : pulse}
        mark={dropped ? undefined : { start: 4, end: 5, t: fade(f, HOOK.markS, HOOK.markS + 4) }}
        insecure={f >= HOOK.warn}
      />
      {/* what the s stands for, pinned under it */}
      {f >= HOOK.tagS && !dropped && (
        <div
          style={{
            position: "absolute",
            top: 950,
            left: 70 + 48 + 56 + 28 + 4 * 26.4 - 30,
            opacity: sTag,
            transform: `scale(${0.8 + 0.2 * sTag})`,
            transformOrigin: "30px 0",
          }}
        >
          <div style={{ width: 0, height: 0, marginLeft: 22, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderBottom: `16px solid ${COLORS.accent}` }} />
          <div
            style={{
              padding: "12px 24px",
              borderRadius: 14,
              backgroundColor: COLORS.accent,
              color: COLORS.onAccent,
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 34,
              whiteSpace: "nowrap",
            }}
          >
            S = Secure（有鎖）
          </div>
        </div>
      )}
      {f >= HOOK.warn && (
        <div
          style={{
            position: "absolute",
            top: 960,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: noLockTag,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 34,
            color: COLORS.muted,
          }}
        >
          http = 沒有 S，沒有鎖
        </div>
      )}
      {/* walks off to his place on the stage */}
      <Hero3D
        {...lerp({ x: 540, y: 1420 }, HERO, prog(f, [242, 268]))}
        size={200 + (HERO_SIZE - 200) * prog(f, [242, 268])}
        beats={[[0, "calm"], [LENS_IN + 70, "wonder"], [LENS_IN + HOOK.warn, "alarmed"]]}
      />
    </Scene>
  );
};

// Twist: the real shop and a look-alike side by side. The pair is made up
// for the video (marked 示意) and differs in exactly one character, o → 0,
// with the same suffix, so the highlight points at the whole difference.
const REAL_URL = "https://shop.example";
const FAKE_URL = "https://sh0p.example";
const DIFF_AT = 10; // the o / 0
const TWIST = { realType: [4, 24], fakeType: [34, 54], fakePulse: [54, 72], mark: 80 };
const TWIST_BARS = [
  { url: REAL_URL, top: 600, label: "原本的網站", type: TWIST.realType, pulse: null },
  { url: FAKE_URL, top: 900, label: "釣魚網站（示意）", type: TWIST.fakeType, pulse: TWIST.fakePulse },
] as const;

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const marked = f >= TWIST.mark;
  return (
    <Scene duration={LEN.twist + XFADE}>
      {TWIST_BARS.map((bar) => (
        <div key={bar.url} style={{ opacity: fade(f, bar.type[0] - 4, bar.type[0]) }}>
          <div style={{ position: "absolute", left: 110, top: bar.top - 52 }}>
            <MonoLabel size={26} color={COLORS.muted}>{bar.label}</MonoLabel>
          </div>
          <AddressBar
            top={bar.top}
            url={bar.url}
            typed={Math.floor(interpolate(f, [bar.type[0], bar.type[1]], [0, bar.url.length], clamp))}
            lockPulse={bar.pulse ? Math.sin(fade(f, bar.pulse[0], bar.pulse[1]) * Math.PI) : 0}
            mark={{ start: DIFF_AT, end: DIFF_AT + 1, t: fade(f, TWIST.mark, TWIST.mark + 4) }}
          />
        </div>
      ))}
      {marked && (
        <div
          style={{
            position: "absolute",
            top: 1080,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: pop(f, TWIST.mark + 6),
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: 40,
            color: COLORS.fg,
          }}
        >
          只差一個字：<span style={{ fontFamily: FONTS.mono, color: COLORS.accent }}>o</span>
          {" → "}
          <span style={{ fontFamily: FONTS.mono, color: COLORS.accent }}>0</span>
          ，兩邊都有鎖頭
        </div>
      )}
      <Hero3D x={540} y={1500} size={200} beats={[[0, "calm"], [TWIST.mark, "alarmed"]]} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage: hero at the top, shop at the bottom, three bystanders on the
// route between them. Runs through the http and pin-it-down scenes.
// ---------------------------------------------------------------------------
const HERO = { x: 540, y: 622 }; // leaves room for a hopping "!" under the captions
const HERO_SIZE = 120;
const SHOP = { x: 540, y: 1460 };
const ROUTE: [number, number][] = [
  [540, 780],
  [420, 935],
  [660, 1095],
  [420, 1255],
  [540, 1370],
];
const SPOTS = [
  { x: 175, y: 935, label: "咖啡廳 Wi-Fi" },
  { x: 905, y: 1095, label: "網路業者" },
  { x: 175, y: 1255, label: "路由器" },
];
const at = (pos: number) => {
  const i = Math.max(0, Math.min(ROUTE.length - 2, Math.floor(pos)));
  const t = Math.max(0, Math.min(1, pos - i));
  const [x1, y1] = ROUTE[i];
  const [x2, y2] = ROUTE[i + 1];
  return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
};
const ROUTE_D = ROUTE.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(
  " ",
);

// Beats inside the stage (frames from the start of the http scene for H,
// from the start of the pin-it-down scene for B).
const H = {
  cardIn: 40,
  card: [[55, 0], [100, 1], [150, 1], [185, 2], [230, 2], [270, 3], [350, 3], [385, 4]] as [number, number][],
  peekC: 270, // router starts reading
  edit: 300, // router changes the amount
  shock: 385, // hero sees what happened
};
const B = {
  caIn: 110, // the certificate authority appears next to the shop
  lockIn: 130, // shop takes out its open padlock
  toCA: [140, 175], // ...brings it to the CA
  stamp: 190, // CA stamps it: that stamp is the certificate
  fromCA: [215, 240], // back onto the route
  lockTravel: [245, 330], // shop sends the open padlock up
  check: [340, 390], // hero checks the stamp (the domain) before using it
  lockAside: [400, 412],
  boxIn: 415,
  secretIn: 430, // hero makes a random secret
  secretCopy: [465, 490], // a copy goes into the box
  lockOnBox: [500, 515],
  snap: 518, // padlock clicks shut
  boxTravel: [530, 630], // the shop's private key waits at the shop
  open: [640, 652], // shop opens it with its private key
  derive: [668, 690], // each side turns the secret into the session key
  keysGlow: [690, 765],
  // 765–855: "this was TLS 1.2; TLS 1.3 does it another way"
  env: [865, 965], // a sealed letter, readable to nobody
  tamperIn: 990,
  tamperTo: [995, 1045], // second letter reaches the router
  tamper: [1055, 1085], // router fiddles with it: the seal breaks
  tamperOn: [1090, 1120],
  reject: 1125, // shop sees the broken seal, throws it away
  tamperOut: [1140, 1158],
  fakeIn: 1180, fakeTravel: [1190, 1240],
  fakeCheck: 1250, fakeCross: 1275, fakeOut: [1325, 1340],
  summary: 1350,
};
const CA = { x: 905, y: 1480 };
// What he feels, by story beat.
const MOODS: [number, Mood][] = [
  [0, "plain"], [H.shock, "alarmed"], [HTTP, "wonder"], [HTTP + B.check[0], "calm"], [HTTP + B.open[0], "happy"],
  [HTTP + B.tamper[0], "worried"], [HTTP + B.reject + 20, "happy"], [HTTP + B.fakeIn, "wonder"], [HTTP + B.fakeCross, "alarmed"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const L = KEY_POINT.beatAt(frame);
  const R = L - HTTP; // frame inside the pin-it-down scene
  const r = (a: number, b: number) => R >= a && R < b;

  // --- http: the postcard ---
  const cardPos = kf(L, H.card);
  const cardOn = L >= H.cardIn && L < H.shock + 17;
  const cardEdit = fade(L, H.edit, H.edit + 18);

  // --- pin it down ---
  const lockPos = kf(R, [[B.lockTravel[0], 4], [B.lockTravel[1], 0]]);
  const lockToSide = kf(R, [[B.lockAside[0], 0], [B.lockAside[1], 1]]);
  const lockToBox = kf(R, [[B.lockOnBox[0], 0], [B.lockOnBox[1], 1]]);
  const boxPos = kf(R, [[B.boxTravel[0], 0], [B.boxTravel[1], 4]]);
  const lockOpen = 1 - fade(R, B.snap - 3, B.snap + 3) + fade(R, B.open[0], B.open[1]);
  const envPos = kf(R, [[B.env[0], 0], [B.env[1], 4]]);
  const tamperPos = kf(R, [[B.tamperTo[0], 0], [B.tamperTo[1], 3], [B.tamperOn[0], 3], [B.tamperOn[1], 4]]);
  const shake = r(B.tamper[0], B.tamper[1]) ? Math.sin(R * 1.9) * 10 : 0;
  const broken = fade(R, B.tamper[1] - 12, B.tamper[1]);
  const fakeT = kf(R, [[B.fakeTravel[0], 0], [B.fakeTravel[1], 1]]);
  const dim = 1 - fade(R, B.summary, B.summary + 15);

  // Who is near the moving object (for the bystanders' reactions).
  let moving: { x: number; y: number; kind: string } | null = null;
  if (cardOn && L >= H.card[0][0]) moving = { ...at(cardPos), kind: "card" };
  if (r(B.lockTravel[0], B.lockTravel[1])) moving = { ...at(lockPos), kind: "lock" };
  if (r(B.boxTravel[0], B.boxTravel[1] + 2)) moving = { ...at(boxPos), kind: "box" };
  if (r(B.env[0], B.env[1] + 2)) moving = { ...at(envPos), kind: "env" };
  if (r(B.tamperTo[0], B.tamperOn[1])) moving = { ...at(tamperPos), kind: "env" };

  const bystanderFace = (i: number) => {
    const s = SPOTS[i];
    if (i === 2 && r(B.tamperTo[1] - 10, B.tamperOn[0])) return "(｀∀´)Ψ";
    if (i === 2 && r(B.fakeIn - 5, B.fakeOut[0])) return "(｀∀´)Ψ";
    if (i === 2 && L >= H.peekC && L < H.card[7][0])
      return L >= H.edit - 6 ? "(｀∀´)Ψ" : "(°o°)";
    if (!moving) return "(・_・)";
    const near = Math.abs(moving.y - s.y) < 70;
    if (!near) return "(・_・)";
    if (moving.kind === "card") return "(°o°)";
    if (moving.kind === "box") return "(-_-;)";
    if (moving.kind === "env") return "(・_・;)";
    return "(・_・)";
  };
  const lookX = (i: number) =>
    moving && Math.abs(moving.y - SPOTS[i].y) < 120
      ? Math.sign(moving.x - SPOTS[i].x) * 12
      : 0;

  const routeDraw = fade(L, 0, 30);

  // Box with the lock on it, as one unit once it travels.
  const boxXY = R < B.boxTravel[0] ? at(0) : at(boxPos);
  const lockSideXY = { x: at(0).x + 190, y: at(0).y };
  const shopLock = { x: SHOP.x + 120, y: SHOP.y - 150 };
  const caLock = { x: CA.x - 10, y: CA.y - 200 };
  const mix = (p: { x: number; y: number }, q: { x: number; y: number }, t: number) => ({
    x: p.x + (q.x - p.x) * t,
    y: p.y + (q.y - p.y) * t,
  });
  const lockXY =
    R < B.fromCA[0]
      ? mix(shopLock, caLock, kf(R, [[B.toCA[0], 0], [B.toCA[1], 1]]))
      : R < B.lockTravel[0]
        ? mix(caLock, at(4), kf(R, [[B.fromCA[0], 0], [B.fromCA[1], 1]]))
        : R < B.lockAside[0]
          ? at(lockPos)
      : R < B.lockOnBox[0]
        ? { x: at(0).x + (lockSideXY.x - at(0).x) * lockToSide, y: at(0).y }
        : {
            x: lockSideXY.x + (boxXY.x - lockSideXY.x) * lockToBox,
            y: lockSideXY.y + (boxXY.y + 20 - lockSideXY.y) * lockToBox,
          };

  // The secret: a copy goes from the hero into the box. After the shop opens
  // the box, each side turns its secret into the session key.
  const secretIntoBox = kf(R, [[B.secretCopy[0], 0], [B.secretCopy[1], 1]]);
  const heroKey = { x: HERO.x + 170, y: HERO.y - 10 };
  const shopKey = { x: SHOP.x - 260, y: SHOP.y };
  const secretArcX = heroKey.x + (boxXY.x - heroKey.x) * secretIntoBox;
  const secretArcY =
    heroKey.y + (boxXY.y - heroKey.y) * secretIntoBox - Math.sin(secretIntoBox * Math.PI) * 90;
  const secretGone = fade(R, B.derive[0], B.derive[1]);
  const keyMade = pop(R, B.derive[0] + 8);
  const keysGlow = Math.sin(fade(R, B.keysGlow[0], B.keysGlow[1]) * Math.PI);

  const fakeFrom = { x: SPOTS[2].x + 90, y: SPOTS[2].y - 60 };
  const fakeTo = { x: 700, y: 790 };
  const tXY = at(tamperPos);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path
            d={`M${HERO.x} ${HERO.y + 60} L${ROUTE[0][0]} ${ROUTE[0][1]} ${ROUTE_D.slice(1)} L${SHOP.x} ${SHOP.y - 80}`}
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth={4}
            strokeDasharray="2 18"
            strokeLinecap="round"
            style={{ clipPath: `inset(0 0 ${(1 - routeDraw) * 100}% 0)` }}
          />
        </svg>

        {SPOTS.map((s, i) => (
          <div key={s.label} style={{ opacity: pop(L, 6 + i * 6) }}>
            <Bystander
              x={s.x}
              y={s.y}
              label={s.label}
              face={bystanderFace(i)}
              faceX={lookX(i)}
            />
          </div>
        ))}
        <div style={{ opacity: fade(L, 22, 32) }}>
          <Shop x={SHOP.x} y={SHOP.y} name="shop.example" />
        </div>
        {/* the certificate authority: only matters once locks need stamps */}
        {R >= B.caIn && (
          <div style={{ opacity: pop(R, B.caIn) * (1 - fade(R, B.summary, B.summary + 15)) }}>
            <Bystander
              x={CA.x}
              y={CA.y}
              label="憑證機構 CA"
              face={r(B.stamp - 10, B.stamp + 20) ? "(｀・ω・)" : r(B.fakeCheck, B.fakeOut[0]) ? "(・_・)" : "(・ω・)"}
              scale={1 + (fade(R, B.stamp - 4, B.stamp) - fade(R, B.stamp, B.stamp + 8)) * 0.15}
            />
          </div>
        )}

        <Hero3D
          {...HERO}
          size={HERO_SIZE}
          beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)}
          tricks={[[HTTP + B.check[0], HTTP + B.check[1], "search"]]} // looks at the stamp
          opacity={KEY_POINT.heroOpacity(frame)}
        />

        {/* http: the postcard */}
        {cardOn && (
          <At
            {...at(cardPos)}
            scale={pop(L, H.cardIn) * (1 - fade(L, H.shock, H.shock + 17) * 0.6)}
            opacity={1 - fade(L, H.shock + 5, H.shock + 17)}
          >
            <Postcard edit={cardEdit} />
          </At>
        )}

        {/* the box that carries the key */}
        {r(B.boxIn, B.open[1] + 20) && (
          <At {...boxXY} scale={pop(R, B.boxIn)} opacity={1 - fade(R, B.open[1] + 5, B.open[1] + 20)}>
            <Box />
          </At>
        )}
        {/* the open padlock, sent by the shop */}
        {r(B.lockIn, B.open[1] + 17) && (
          <At {...lockXY} scale={pop(R, B.lockIn)} opacity={1 - fade(R, B.open[1] + 5, B.open[1] + 17)}>
            <div style={{ position: "relative", transform: `scale(${1 + Math.sin(fade(R, B.check[0], B.check[0] + 16) * Math.PI) * 0.25 + (r(B.check[0], B.check[1]) ? 0.2 : 0) * fade(R, B.check[0], B.check[0] + 8)})` }}>
              <Padlock size={110} open={lockOpen} seal={R >= B.stamp} />
            </div>
          </At>
        )}
        {/* what the stamp says, shown when it is made and when it is checked */}
        {(r(B.stamp, B.fromCA[0] + 10) || r(B.check[0], B.check[1] + 10)) && (
          <At
            x={R < B.check[0] ? lockXY.x - 195 : lockXY.x}
            y={R < B.check[0] ? lockXY.y + 10 : lockXY.y + 105}
            opacity={
              R < B.check[0]
                ? pop(R, B.stamp) * (1 - fade(R, B.fromCA[0], B.fromCA[0] + 10))
                : fade(R, B.check[0] + 6, B.check[0] + 14) * (1 - fade(R, B.check[1], B.check[1] + 10))
            }
          >
            <div
              style={{
                padding: "8px 18px",
                borderRadius: 10,
                backgroundColor: COLORS.accent,
                color: COLORS.onAccent,
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 26,
                whiteSpace: "nowrap",
              }}
            >
              ✓ shop.example
            </div>
          </At>
        )}
        {/* the hero's secret, and the copy going into the box */}
        {r(B.secretIn, B.derive[1]) && (
          <At {...heroKey} scale={pop(R, B.secretIn) * (1 - secretGone * 0.5)} opacity={1 - secretGone}>
            <Secret />
          </At>
        )}
        {r(B.secretCopy[0], B.secretCopy[1] + 1) && (
          <At x={secretArcX} y={secretArcY} scale={1 - secretIntoBox * 0.4}>
            <Secret />
          </At>
        )}
        {/* the shop's private key: it never leaves the shop */}
        {r(B.boxTravel[0], B.open[1] + 15) && (
          <At
            x={shopKey.x}
            y={shopKey.y}
            scale={pop(R, B.boxTravel[0])}
            opacity={1 - fade(R, B.open[1], B.open[1] + 15)}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <Key color={COLORS.muted} size={90} />
              <MonoLabel size={22} color={COLORS.muted}>私鑰</MonoLabel>
            </div>
          </At>
        )}
        {/* the shop's copy of the secret, once it opens the box */}
        {r(B.open[1], B.derive[1]) && (
          <At
            x={shopKey.x}
            y={shopKey.y + interpolate(R, [B.open[1], B.open[1] + 12], [-60, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}
            scale={pop(R, B.open[1]) * (1 - secretGone * 0.5)}
            opacity={1 - secretGone}
          >
            <Secret />
          </At>
        )}
        {/* each side makes the session key from the secret */}
        {r(B.derive[0] + 8, B.summary) && (
          <>
            <At {...heroKey} scale={keyMade}>
              <Key glow={keysGlow} />
            </At>
            <At {...shopKey} scale={keyMade}>
              <Key glow={keysGlow} />
            </At>
          </>
        )}

        {/* sealed letters */}
        {r(B.env[0] - 5, B.env[1] + 15) && (
          <At
            {...at(envPos)}
            scale={pop(R, B.env[0] - 5) * (1 - fade(R, B.env[1], B.env[1] + 13) * 0.6)}
            opacity={1 - fade(R, B.env[1] + 3, B.env[1] + 13)}
          >
            <Envelope />
          </At>
        )}

        {/* a tampered letter: the seal breaks, the shop throws it away */}
        {r(B.tamperIn, B.tamperOut[1]) && (
          <At
            x={tXY.x + shake}
            y={tXY.y + fade(R, B.tamperOut[0], B.tamperOut[1]) * 80}
            scale={pop(R, B.tamperIn)}
            opacity={1 - fade(R, B.tamperOut[0], B.tamperOut[1])}
            rotate={fade(R, B.tamperOut[0], B.tamperOut[1]) * 14}
          >
            <div style={{ position: "relative" }}>
              <Envelope broken={broken} text={broken > 0.5 ? "x9#Qf2@ZZ!%" : undefined} />
              {R >= B.reject && (
                <div
                  style={{
                    position: "absolute",
                    left: 145 - 45,
                    top: 84 - 45,
                    transform: `scale(${pop(R, B.reject)})`,
                  }}
                >
                  <Cross size={90} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}
        {R >= B.reject && R < B.tamperOut[1] + 10 && (
          <At x={SHOP.x - 250} y={SHOP.y - 110} opacity={pop(R, B.reject) * (1 - fade(R, B.tamperOut[1], B.tamperOut[1] + 10))}>
            <MonoLabel size={26}>被改過 ✕</MonoLabel>
          </At>
        )}

        {/* an impostor sends a lock without the stamp */}
        {r(B.fakeIn, B.fakeOut[1]) && (
          <At
            x={fakeFrom.x + (fakeTo.x - fakeFrom.x) * fakeT}
            y={fakeFrom.y + (fakeTo.y - fakeFrom.y) * fakeT + fade(R, B.fakeOut[0], B.fakeOut[1]) * 90}
            scale={pop(R, B.fakeIn) * (1 + Math.sin(fade(R, B.fakeCheck, B.fakeCheck + 20) * Math.PI) * 0.12)}
            opacity={1 - fade(R, B.fakeOut[0], B.fakeOut[1])}
          >
            <div style={{ position: "relative" }}>
              <Padlock size={130} open={1} missingSeal />
              {R >= B.fakeCross && (
                <div style={{ position: "absolute", left: 20, top: 40, transform: `scale(${pop(R, B.fakeCross)})` }}>
                  <Cross size={90} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}
      </AbsoluteFill>

      {R >= B.summary && <Summary frame={R - B.summary} />}

      {/* the answer in one line, once both sides have the key */}
      <KeyPoint hold={KEY_POINT} text={"只有「你和網站」有鑰匙\n路上的人「打不開」"} act="cheer" />
    </AbsoluteFill>
  );
};

// Each point shows the prop from the story that proved it.
const SUMMARY = [
  { title: "不被偷看", detail: "路上只看到亂碼", Prop: () => <Envelope /> },
  { title: "不被偷改", detail: "改過，收件人會發現", Prop: () => <Envelope broken={1} text="x9#Qf2@ZZ!%" /> },
  { title: "不被冒充", detail: "驗證連線對象符合指定網域", Prop: () => <Padlock size={120} seal /> },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div
        style={{
          marginTop: 20,
          display: "flex",
          alignItems: "center",
          gap: 28,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 76,
          color: COLORS.fg,
        }}
      >
        <Padlock size={80} seal />
        鎖頭鎖住的是
      </div>
    </div>
    <HeroSitting x={655} size={130} ground={248} at={20} from={frame} until={LEN.http + LEN.pin - BLOCKS_CUT - KEY_POINT.on(HTTP + B.summary)} />
    <div
      style={{ marginTop: 80, display: "flex", flexDirection: "column", gap: 40 }}
    >
      {SUMMARY.map((row, i) => {
        const o = fade(frame, 16 + i * 22, 28 + i * 22);
        return (
          <div
            key={row.title}
            style={{
              opacity: o,
              display: "flex",
              alignItems: "center",
              gap: 36,
              padding: "36px 44px",
              borderRadius: 24,
              backgroundColor: COLORS.surface,
              border: `2px solid ${COLORS.border}`,
            }}
          >
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: "50%",
                backgroundColor: COLORS.accent,
                color: COLORS.onAccent,
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              0{i + 1}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: FONTS.body,
                  fontWeight: 700,
                  fontSize: 58,
                  color: COLORS.fg,
                }}
              >
                {row.title}
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONTS.body,
                  fontSize: 34,
                  color: COLORS.muted,
                }}
              >
                {row.detail}
              </div>
            </div>
            <div
              style={{
                width: 150,
                height: 120,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <div style={{ transform: `scale(${i < 2 ? 0.58 : 0.85})` }}>
                <row.Prop />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Build it: the same story in curl -v output
// ---------------------------------------------------------------------------
// The story above is the classic TLS 1.2 RSA key exchange. This part only
// looks at a real connection: which TLS version it used and whether the
// certificate checked out. It does not try to force RSA: --tls-max only caps
// the version, and nothing in this output (cipher, certificate type, verify
// ok) tells you which key exchange was used.
//
// OUTPUT is trimmed from a real run (curl 8.7.1, macOS 26.7, 2026-12-21);
// it differs by machine and server, so the scene says so on screen. The
// "(304)" is how this curl build prints TLS 1.3 (version 0x0304).
const CMD = "$ curl -v https://example.com";
// The handshake lines in between are left out ("* …") so the rest can be
// set larger on a phone.
const OUTPUT = [
  "* Connected to example.com (104.20.23.154) port 443",
  "* …",
  "* SSL connection using TLSv1.3 / AEAD-CHACHA20-POLY1305-SHA256",
  "*  subject: CN=example.com",
  '*  subjectAltName: host "example.com" matched cert\'s "example.com"',
  "*  SSL certificate verify ok.",
  "< HTTP/2 200",
];
// The longest line (64 characters) fits at 24px with a little room:
// 64 × 14.4px = 922px of the 972px inside the terminal. Below it, the highlighted line again at a
// size a phone can read (LineLoupe), then the note and the callouts.
const TERMINAL_LAYOUT = { fontSize: 24, lineHeight: 1.6, inset: 30, pad: 24, calloutTop: 1100 };
// Which output line each callout points at, and when it appears.
const CALLOUTS = [
  { line: 2, at: 130, tag: "TLSv1.3", text: "這次連線的「版本」與加密套件" },
  { line: 4, at: 195, tag: "matched", text: "憑證上的網域「對得上」網址" },
  { line: 5, at: 260, tag: "verify ok", text: "這次連線的憑證「驗證通過」" },
];

// Under the terminal: this is one real run, not the only possible output.
const OutputNote: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 1040,
        left: 70,
        right: 70,
        opacity: fade(f, 120, 130) * (1 - fade(f, LEN.build, LEN.build + XFADE)),
        fontFamily: FONTS.body,
        fontSize: 28,
        color: COLORS.muted,
      }}
    >
      ※ 實測輸出節錄，內容依環境而異
    </div>
  );
};

// The line the current callout points at, repeated large enough to read on
// a phone. Wraps instead of cutting the line off.
const LineLoupe: React.FC = () => {
  const f = useCurrentFrame();
  const current = [...CALLOUTS].reverse().find((c) => f >= c.at);
  if (!current) return null;
  const sinceSwitch = f - current.at;
  return (
    <div
      style={{
        position: "absolute",
        top: 905,
        left: 30,
        right: 30,
        opacity: Math.min(fade(sinceSwitch, 0, 8), 1 - fade(f, LEN.build, LEN.build + XFADE)),
        padding: "16px 24px 16px 18px",
        borderLeft: `6px solid ${COLORS.accent}`,
        borderRadius: 12,
        backgroundColor: "rgba(255,106,0,0.14)",
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 30,
        lineHeight: 1.4,
        color: COLORS.fg,
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
      }}
    >
      {OUTPUT[current.line]}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Sound: SFX in public/sfx, each pinned to its story beat.
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "pop.wav", at: H0 + 70, volume: 0.4 }, // hero wonders
  { file: "pop.wav", at: H0 + HOOK.tagS, volume: 0.4 }, // S = Secure
  { file: "click.wav", at: H0 + HOOK.dropS, volume: 0.6 }, // s deleted
  { file: "alert.wav", at: H0 + HOOK.warn, volume: 0.4 }, // 不安全
  { file: "pop.wav", at: AT.http + H.cardIn, volume: 0.4 }, // postcard written
  { file: "alert.wav", at: AT.http + H.edit, volume: 0.4 }, // amount changed
  { file: "pop.wav", at: pin(B.lockIn), volume: 0.4 }, // shop takes out its lock
  { file: "click.wav", at: pin(B.stamp), volume: 0.6 }, // CA stamps it
  { file: "confirm.wav", at: pin(B.check[0] + 8), volume: 0.4 }, // hero checks the stamp
  { file: "pop.wav", at: pin(B.secretIn), volume: 0.35 }, // hero makes a secret
  { file: "click.wav", at: pin(B.snap), volume: 0.6 }, // lock snaps shut
  { file: "confirm.wav", at: pin(B.open[0]), volume: 0.45 }, // shop opens it
  { file: "pop.wav", at: pin(B.derive[0] + 8), volume: 0.35 }, // both sides make the key
  { file: "alert.wav", at: pin(B.reject), volume: 0.4 }, // tampered letter rejected
  { file: "alert.wav", at: pin(B.fakeCross), volume: 0.4 }, // impostor rejected
  { file: "success.wav", at: pin(B.summary + 10), volume: 0.4 }, // summary
  { file: "confirm.wav", at: AT.build + CALLOUTS[2].at, volume: 0.45 }, // verify ok
  { file: "alert.wav", at: AT.twist + TWIST.mark, volume: 0.4 }, // look-alike URL
];

export const HttpsLockShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: AT.pin, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="https-lock-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={1} title={"網址前面的「鎖頭」\n到底在鎖什麼？"} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.http} durationInFrames={LEN.http + LEN.pin}>
      <Scene duration={LEN.http + LEN.pin} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.build} durationInFrames={LEN.build + XFADE}>
      <TerminalCallouts duration={LEN.build + XFADE} cmd={CMD} output={OUTPUT} callouts={CALLOUTS} layout={TERMINAL_LAYOUT} />
      <OutputNote />
      <LineLoupe />
    </Sequence>
    <Sequence from={AT.twist} durationInFrames={LEN.twist + XFADE}>
      <Twist />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="鎖頭在鎖什麼？"
        subtitle="https = 路上的信，只有你和網站看得懂"
        chips={["不被偷看", "不被偷改", "不被冒充"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
