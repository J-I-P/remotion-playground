// "為什麼網址前面有 https，鎖頭到底在鎖什麼？" — a story Short.
// Ask why (the lock, then http as a postcard) → Pin it down (how the lock
// is made: open padlock, shared key, sealed letters, certificate) → Build it
// (see it yourself with curl -v) → one warning → end card.
//
// Nothing slides in as a sticker: every object moves because something in
// the story sends it somewhere, along the one route between the hero and
// the shop. All timing is in frames at 30fps.
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { Logo } from "../../brand/Logo";
import { COLORS, FONTS } from "../../brand/tokens";
import {
  clamp,
  FlowChips,
  MonoLabel,
  Reveal,
  Scene,
  StepProgress,
  TaglineFooter,
  TopBar,
} from "../parts";
import {
  At,
  Box,
  Bystander,
  Cross,
  Envelope,
  Hero,
  Key,
  Padlock,
  Postcard,
  Shop,
} from "./props";

export const FPS = 30;

// Scene lengths. Each scene starts where the previous one ends.
const LEN = {
  intro: 66, // channel opener: the dot + this episode's question
  hook: 270, // the lock in the address bar: what is it locking?
  http: 450, // http = a postcard everyone on the way can read and edit
  pin: 1490, // how https locks it, then the three things the lock means
  build: 330, // curl -v: the same steps, for real
  twist: 240, // phishing sites have the lock too
  end: 180,
};
const ORDER = ["intro", "hook", "http", "pin", "build", "twist", "end"] as const;
const AT = Object.fromEntries(
  ORDER.map((k, i) => [k, ORDER.slice(0, i).reduce((t, j) => t + LEN[j], 0)]),
) as Record<(typeof ORDER)[number], number>;
export const HTTPS_LOCK_FRAMES = AT.end + LEN.end;

const XFADE = 10;
const ease = Easing.inOut(Easing.cubic);

// Keyframes: [[frame, value], ...] with ease-in-out between them.
const kf = (frame: number, keys: [number, number][]) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { ...clamp, easing: ease },
  );
const pop = (frame: number, at: number) =>
  interpolate(frame, [at, at + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(2)),
  });
const fade = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], clamp);

// ---------------------------------------------------------------------------
// Captions: one line of story at a time, at the top of the frame.
// Words in 「」 are the ones to remember, so they are orange.
// ---------------------------------------------------------------------------
type Caption = { from: number; to: number; label: string; text: string };

const S = AT.http;
const P = AT.pin;
const CAPTIONS: Caption[] = [
  { from: AT.hook, to: AT.hook + 125, label: "// Ask why", text: "每天都看到它\n但它到底在保護什麼？" },
  { from: AT.hook + 125, to: AT.hook + 190, label: "// Ask why", text: "https 的「s」\n就是 Secure：有上鎖" },
  { from: AT.hook + 190, to: AT.http, label: "// Ask why", text: "少了 s 的 http\n就是「沒有鎖」" },
  { from: S, to: S + 110, label: "// Ask why · 先看沒有鎖的 http", text: "沒有鎖的 http\n就像寄一張「明信片」" },
  { from: S + 110, to: S + 280, label: "// Ask why · 先看沒有鎖的 http", text: "路上經過的每一站\n都看得到內容" },
  { from: S + 280, to: P, label: "// Ask why · 先看沒有鎖的 http", text: "甚至可以\n偷偷「改掉」再送出去" },
  { from: P, to: P + 120, label: "// Pin it down", text: "那就上鎖吧。\n可是，鑰匙要怎麼交給對方？" },
  { from: P + 120, to: P + 215, label: "// Pin it down", text: "商店先把自己的鎖，拿去給\n「憑證機構」蓋章" },
  { from: P + 215, to: P + 330, label: "// Pin it down", text: "這把蓋了章的鎖，就叫「憑證」\n印章是憑證機構的「簽名」" },
  { from: P + 330, to: P + 420, label: "// Pin it down", text: "打開的鎖寄到了。\n小點先看印章：是本人，沒錯" },
  { from: P + 420, to: P + 525, label: "// Pin it down", text: "小點做一把「這次專用的鑰匙」\n放進盒子，用商店的鎖扣上" },
  { from: P + 525, to: P + 640, label: "// Pin it down", text: "盒子寄回去。這把鎖誰都能扣上\n但只有商店打得開" },
  { from: P + 640, to: P + 765, label: "// Pin it down", text: "商店打開盒子\n現在只有你們倆有「同一把鑰匙」" },
  { from: P + 765, to: P + 900, label: "// Pin it down", text: "之後每封信都用它鎖起來、封好\n路上只看到「亂碼」" },
  { from: P + 900, to: P + 1000, label: "// Pin it down", text: "如果路由器\n偷改這封信呢？" },
  { from: P + 1000, to: P + 1085, label: "// Pin it down", text: "信被動過，封口就裂開\n商店一看就知道「被改過」，丟掉" },
  { from: P + 1085, to: P + 1170, label: "// Pin it down", text: "那如果有人假冒商店\n寄自己的鎖來？" },
  { from: P + 1170, to: P + 1260, label: "// Pin it down", text: "鎖上沒有憑證機構的「印章」\n小點就不收" },
  { from: AT.build, to: AT.twist, label: "// Build it", text: "自己看一次：\n終端機輸入 curl -v" },
  { from: AT.twist, to: AT.twist + 115, label: "// 最後提醒", text: "但注意：\n釣魚網站「一樣有鎖頭」" },
  { from: AT.twist + 115, to: AT.end, label: "// 最後提醒", text: "鎖頭保證「路上安全」\n不保證「對方是好人」" },
];

const Highlighted: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(「[^」]*」)/).map((part, i) =>
      part.startsWith("「") ? (
        <span key={i} style={{ color: COLORS.accent }}>
          {part}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {CAPTIONS.map((c) => {
        const o = Math.min(
          fade(frame, c.from, c.from + 8),
          1 - fade(frame, c.to - 8, c.to),
        );
        if (o <= 0) return null;
        return (
          <div
            key={c.from}
            style={{
              position: "absolute",
              top: 178,
              left: 80,
              right: 80,
              opacity: o,
            }}
          >
            <MonoLabel size={24}>{c.label}</MonoLabel>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONTS.body,
                fontWeight: 700,
                fontSize: 60,
                lineHeight: 1.32,
                color: COLORS.fg,
                whiteSpace: "pre-line",
              }}
            >
              <Highlighted text={c.text} />
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------------------
// Address bar (hook and twist)
// ---------------------------------------------------------------------------
const AddressBar: React.FC<{
  url: string;
  typed: number; // characters shown
  lockPulse: number; // 0..1
  mark?: { start: number; end: number; t: number }; // underline a typo
  insecure?: boolean; // http: no lock, the browser's "不安全" warning instead
}> = ({ url, typed, lockPulse, mark, insecure = false }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      right: 70,
      top: 780,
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
  const f = useCurrentFrame();
  const dropped = f >= HOOK.dropS;
  const url = dropped ? "http://shop.example" : "https://shop.example";
  const typed = dropped
    ? url.length
    : Math.floor(interpolate(f, [8, 38], [0, url.length], clamp));
  const pulse = Math.sin(fade(f, 48, 78) * Math.PI);
  const wonder = f >= 70;
  const hop = Math.sin(fade(f, 70, 82) * Math.PI);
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
      <Hero
        x={540}
        y={1300 - hop * 40}
        face={f >= HOOK.warn ? "(°ロ°)!" : wonder ? "(・_・?)" : "(・_・)"}
        tilt={wonder && f < HOOK.warn ? 8 : 0}
        squash={fade(f, 82, 86) - fade(f, 86, 94) + fade(f, HOOK.warn, HOOK.warn + 4) - fade(f, HOOK.warn + 4, HOOK.warn + 12)}
      />
    </Scene>
  );
};

// Channel opener: the curiosity dot pops in and asks this episode's question.
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const dot = pop(f, 4);
  return (
    <Scene duration={LEN.intro + XFADE}>
      <Hero
        x={540}
        y={700}
        size={150}
        face={f >= 14 ? "(・_・?)" : ""}
        tilt={f >= 14 ? 8 : 0}
        squash={fade(f, 4, 8) - fade(f, 8, 16)}
        opacity={dot}
      />
      <div
        style={{
          position: "absolute",
          top: 900,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: fade(f, 20, 30),
        }}
      >
        <MonoLabel size={28} style={{ letterSpacing: 8 }}>
          Ask why #01
        </MonoLabel>
        <div
          style={{
            marginTop: 26,
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: 88,
            lineHeight: 1.3,
            color: COLORS.fg,
          }}
        >
          網址前面的
          <span style={{ color: COLORS.accent }}>「鎖頭」</span>
          <br />
          到底在鎖什麼？
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1420,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: fade(f, 28, 38),
        }}
      >
        <Logo variant="horizontal" height={64} />
      </div>
    </Scene>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const url = "https://shop-examp1e.com";
  return (
    <Scene duration={LEN.twist + XFADE}>
      <AddressBar
        url={url}
        typed={Math.floor(interpolate(f, [4, 30], [0, url.length], clamp))}
        lockPulse={Math.sin(fade(f, 30, 50) * Math.PI)}
        mark={{ start: 18, end: 19, t: fade(f, 64, 68) }}
      />
      <Hero
        x={540}
        y={1240}
        face={f >= 64 ? "(°ロ°)!" : "(・ω・)"}
        squash={fade(f, 64, 68) - fade(f, 68, 78)}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage: hero at the top, shop at the bottom, three bystanders on the
// route between them. Runs through the http and pin-it-down scenes.
// ---------------------------------------------------------------------------
const HERO = { x: 540, y: 600 };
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
  check: [340, 390], // hero checks the stamp before using it
  lockAside: [400, 412],
  boxIn: 415,
  keyIn: 430, // hero makes the session key
  keyCopy: [465, 490], // a copy goes into the box
  lockOnBox: [500, 515],
  snap: 518, // padlock clicks shut
  boxTravel: [530, 630],
  open: [640, 652], // shop opens it with its own key
  keysGlow: [655, 760],
  env: [775, 875], // a sealed letter, readable to nobody
  tamperIn: 900,
  tamperTo: [905, 955], // second letter reaches the router
  tamper: [965, 995], // router fiddles with it: the seal breaks
  tamperOn: [1000, 1030],
  reject: 1035, // shop sees the broken seal, throws it away
  tamperOut: [1050, 1068],
  fakeIn: 1090, fakeTravel: [1100, 1150],
  fakeCheck: 1160, fakeCross: 1185, fakeOut: [1235, 1250],
  summary: 1260,
};
const CA = { x: 905, y: 1480 };

const Stage: React.FC = () => {
  const L = useCurrentFrame();
  const R = L - LEN.http; // frame inside the pin-it-down scene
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

  const heroFace =
    L < H.shock
      ? "(・_・)"
      : R < 0
        ? "(°ロ°)!"
        : R < B.check[0]
          ? "(・_・?)"
          : R < B.keyIn
            ? "(・ω・)"
          : R < B.open[0]
            ? "(・ω・)"
            : R < B.tamper[0]
              ? "(＾▽＾)"
              : R < B.reject + 20
                ? "(・_・;)"
                : R < B.fakeIn
                  ? "(＾▽＾)"
                  : R < B.fakeCross
                    ? "(・_・?)"
                    : "(¬_¬)";
  const heroSquash =
    fade(L, H.shock, H.shock + 4) - fade(L, H.shock + 4, H.shock + 13) +
    (fade(R, B.fakeCross, B.fakeCross + 4) - fade(R, B.fakeCross + 4, B.fakeCross + 13));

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

  // The key copy: from the hero's key into the box.
  const keyIntoBox = kf(R, [[B.keyCopy[0], 0], [B.keyCopy[1], 1]]);
  const heroKey = { x: HERO.x + 170, y: HERO.y - 10 };
  const keyArcX = heroKey.x + (boxXY.x - heroKey.x) * keyIntoBox;
  const keyArcY =
    heroKey.y + (boxXY.y - heroKey.y) * keyIntoBox - Math.sin(keyIntoBox * Math.PI) * 90;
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

        <Hero
          x={HERO.x}
          y={HERO.y}
          face={heroFace}
          squash={heroSquash}
          tilt={heroFace === "(・_・?)" ? 8 : 0}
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
        {/* the hero's key, and the copy going into the box */}
        {r(B.keyIn, B.summary) && (
          <At {...heroKey} scale={pop(R, B.keyIn)}>
            <Key glow={keysGlow} />
          </At>
        )}
        {r(B.keyCopy[0], B.keyCopy[1] + 1) && (
          <At x={keyArcX} y={keyArcY} scale={1 - keyIntoBox * 0.4}>
            <Key />
          </At>
        )}
        {/* the shop's copy, once it opens the box */}
        {r(B.open[1], B.summary) && (
          <At
            x={SHOP.x - 260}
            y={SHOP.y + interpolate(R, [B.open[1], B.open[1] + 12], [-60, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}
            scale={pop(R, B.open[1])}
          >
            <Key glow={keysGlow} />
          </At>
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
    </AbsoluteFill>
  );
};

// Each point shows the prop from the story that proved it.
const SUMMARY = [
  { title: "不被偷看", detail: "路上只看到亂碼", Prop: () => <Envelope /> },
  { title: "不被偷改", detail: "改過，收件人會發現", Prop: () => <Envelope broken={1} text="x9#Qf2@ZZ!%" /> },
  { title: "不被冒充", detail: "憑證證明對方是本人", Prop: () => <Padlock size={120} seal /> },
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
const CMD = "$ curl -v https://example.com";
const OUTPUT = [
  "* Connected to example.com port 443",
  "* TLSv1.3 (OUT), TLS handshake, Client hello (1):",
  "* TLSv1.3 (IN), TLS handshake, Server hello (2):",
  "* TLSv1.3 (IN), TLS handshake, Certificate (11):",
  "* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384",
  "*  SSL certificate verify ok.",
  "> GET / HTTP/2",
  "< HTTP/2 200",
];
// Which output line each callout points at, and when it appears.
const CALLOUTS = [
  { line: 3, at: 130, tag: "Certificate", text: "商店出示「憑證」：蓋了章的鎖" },
  { line: 4, at: 195, tag: "TLS_AES_256", text: "之後的信都用「共同鑰匙」上鎖" },
  { line: 5, at: 260, tag: "verify ok", text: "印章是真的，「不是冒充」" },
];

const Build: React.FC = () => {
  const f = useCurrentFrame();
  const typed = Math.floor(interpolate(f, [8, 36], [0, CMD.length], clamp));
  const shown = Math.floor(interpolate(f, [48, 48 + OUTPUT.length * 8], [0, OUTPUT.length], clamp));
  const current = [...CALLOUTS].reverse().find((c) => f >= c.at);
  return (
    <Scene duration={LEN.build + XFADE}>
      <div
        style={{
          position: "absolute",
          top: 450,
          left: 50,
          right: 50,
          borderRadius: 24,
          backgroundColor: "#0A1522",
          border: `2px solid ${COLORS.border}`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: 56,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "0 26px",
            backgroundColor: COLORS.surface,
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.22)",
              }}
            />
          ))}
        </div>
        <div
          style={{
            padding: "28px 30px 34px",
            fontFamily: FONTS.mono,
            fontSize: 25,
            lineHeight: 1.75,
            color: COLORS.muted,
            whiteSpace: "pre",
          }}
        >
          <div style={{ color: COLORS.fg, fontWeight: 700 }}>
            {CMD.slice(0, typed)}
          </div>
          {OUTPUT.slice(0, shown).map((line, i) => {
            const lit = current?.line === i;
            return (
              <div
                key={line}
                style={{
                  margin: "0 -30px",
                  padding: "0 30px 0 24px",
                  borderLeft: `6px solid ${lit ? COLORS.accent : "transparent"}`,
                  backgroundColor: lit ? "rgba(255,106,0,0.14)" : "transparent",
                  color: lit ? COLORS.fg : undefined,
                }}
              >
                {line}
              </div>
            );
          })}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1140,
          left: 70,
          right: 70,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {CALLOUTS.map((c) => {
          const o = fade(f, c.at, c.at + 8);
          const lit = current === c;
          return (
            <div
              key={c.text}
              style={{
                opacity: o * (lit ? 1 : 0.55),
                display: "flex",
                alignItems: "center",
                gap: 26,
                padding: "26px 34px",
                borderRadius: 20,
                backgroundColor: COLORS.surface,
                border: `2px solid ${lit ? COLORS.accent : COLORS.border}`,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 28,
                  color: COLORS.accent,
                  minWidth: 206,
                }}
              >
                {c.tag}
              </div>
              <div
                style={{
                  fontFamily: FONTS.body,
                  fontWeight: 700,
                  fontSize: 38,
                  color: COLORS.fg,
                }}
              >
                <Highlighted text={c.text} />
              </div>
            </div>
          );
        })}
      </div>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// End card
// ---------------------------------------------------------------------------
const End: React.FC = () => (
  <Scene duration={LEN.end} fadeOut={false}>
    <Reveal delay={0} style={{ position: "absolute", top: 230, left: 0, right: 0 }}>
      <Logo variant="stacked" height={260} style={{ margin: "0 auto" }} />
    </Reveal>
    <div style={{ position: "absolute", top: 680, left: 0, right: 0, textAlign: "center" }}>
      <Reveal delay={8}>
        <div
          style={{
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: 92,
            color: COLORS.fg,
          }}
        >
          鎖頭在鎖什麼？
        </div>
      </Reveal>
      <Reveal delay={14}>
        <div
          style={{
            marginTop: 14,
            fontFamily: FONTS.body,
            fontSize: 36,
            color: COLORS.muted,
          }}
        >
          https = 路上的信，只有你和網站看得懂
        </div>
      </Reveal>
    </div>
    <div style={{ position: "absolute", top: 960, left: 0, right: 0 }}>
      <FlowChips items={["不被偷看", "不被偷改", "不被冒充"]} delay={20} />
    </div>
    <Reveal
      delay={40}
      style={{
        position: "absolute",
        top: 1180,
        left: 90,
        right: 90,
        padding: "44px 48px",
        borderRadius: 28,
        backgroundColor: COLORS.surface,
        border: `2px solid ${COLORS.border}`,
      }}
    >
      <MonoLabel size={24}>Ask why. Pin it down. Build it.</MonoLabel>
      <div
        style={{
          marginTop: 20,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 52,
          lineHeight: 1.35,
          color: COLORS.fg,
        }}
      >
        你最近好奇的「為什麼」是什麼？
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: FONTS.body,
          fontSize: 32,
          color: COLORS.muted,
        }}
      >
        留言告訴我，下一集一起把它弄懂
      </div>
    </Reveal>
  </Scene>
);

// ---------------------------------------------------------------------------
// Sound: placeholder SFX in public/sfx, each pinned to its story beat.
// ---------------------------------------------------------------------------
const SFX = [
  { file: "pop.wav", at: AT.intro + 4, volume: 0.45 }, // opener dot
  { file: "confirm.wav", at: AT.intro + 22, volume: 0.35 }, // title lands
  { file: "pop.wav", at: AT.hook + 70, volume: 0.4 }, // hero wonders
  { file: "pop.wav", at: AT.hook + HOOK.tagS, volume: 0.4 }, // S = Secure
  { file: "click.wav", at: AT.hook + HOOK.dropS, volume: 0.6 }, // s deleted
  { file: "alert.wav", at: AT.hook + HOOK.warn, volume: 0.4 }, // 不安全
  { file: "pop.wav", at: AT.http + H.cardIn, volume: 0.4 }, // postcard written
  { file: "alert.wav", at: AT.http + H.edit, volume: 0.4 }, // amount changed
  { file: "pop.wav", at: AT.pin + B.lockIn, volume: 0.4 }, // shop takes out its lock
  { file: "click.wav", at: AT.pin + B.stamp, volume: 0.6 }, // CA stamps it
  { file: "confirm.wav", at: AT.pin + B.check[0] + 8, volume: 0.4 }, // hero checks the stamp
  { file: "pop.wav", at: AT.pin + B.keyIn, volume: 0.35 }, // hero makes a key
  { file: "click.wav", at: AT.pin + B.snap, volume: 0.6 }, // lock snaps shut
  { file: "confirm.wav", at: AT.pin + B.open[0], volume: 0.45 }, // shop opens it
  { file: "alert.wav", at: AT.pin + B.reject, volume: 0.4 }, // tampered letter rejected
  { file: "alert.wav", at: AT.pin + B.fakeCross, volume: 0.4 }, // impostor rejected
  { file: "success.wav", at: AT.pin + B.summary + 10, volume: 0.4 }, // summary
  { file: "confirm.wav", at: AT.build + 260, volume: 0.45 }, // verify ok
  { file: "alert.wav", at: AT.twist + 64, volume: 0.4 }, // look-alike URL
  { file: "pop.wav", at: AT.end, volume: 0.4 }, // end card
];

export const HttpsLockShort: React.FC = () => {
  useFontsSettled();
  const frame = useCurrentFrame();
  const chromeOut = Math.min(
    fade(frame, AT.hook - 6, AT.hook + 6),
    1 - fade(frame, AT.end - 10, AT.end),
  );
  const fills = [
    fade(frame, AT.hook, AT.pin),
    fade(frame, AT.pin, AT.build),
    fade(frame, AT.build, AT.end),
  ];
  return (
    <AbsoluteFill>
      <BrandBackground />

      <Sequence durationInFrames={LEN.intro + XFADE}>
        <Intro />
      </Sequence>
      <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
        <Hook />
      </Sequence>
      <Sequence from={AT.http} durationInFrames={LEN.http + LEN.pin + XFADE}>
        <Scene duration={LEN.http + LEN.pin + XFADE}>
          <Stage />
        </Scene>
      </Sequence>
      <Sequence from={AT.build} durationInFrames={LEN.build + XFADE}>
        <Build />
      </Sequence>
      <Sequence from={AT.twist} durationInFrames={LEN.twist + XFADE}>
        <Twist />
      </Sequence>
      <Sequence from={AT.end}>
        <End />
      </Sequence>

      <Captions />

      {frame >= AT.hook - 6 && frame < AT.end && <TopBar showClock opacity={chromeOut} />}
      <StepProgress fills={fills} opacity={chromeOut} />
      <TaglineFooter opacity={chromeOut} />

      {/* Background music: scripts/make-https-lock-bgm.py (synthesized, free to use). */}
      <Html5Audio src={staticFile("music/https-lock-bgm.wav")} volume={1} />

      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={30}>
          <Html5Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
