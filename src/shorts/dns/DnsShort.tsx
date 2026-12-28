// "打網址，電腦怎麼知道要去哪裡？" — Ask why #02, a story Short about DNS.
// Same world as #01: the hero, shop.example, the router. The hero plays the
// viewer's own computer, so captions say 電腦 and never give him a name.
// Ask why (a letter with only a name can't be delivered) → Pin it down (own
// notebook → resolver → root → .example → the owner; the resolver writes it
// down with an hourglass; a neighbour gets it instantly; the hourglass runs
// out; a fake answer is caught because the lock has no certificate stamp) → Build it
// (dig +trace) → end card. All timing is in frames at 30fps.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Cross, Padlock } from "../https-lock/props";
import { along, clamp, fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { At, Bystander, Shop } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroPoint, HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroIris, HeroOpener, IRIS_CUT, IRIS_FRAMES, OPENER_HERO, OPENER_SOUND } from "../../story/hero3d/opener";
import { TRANSITIONS } from "../../story/hero3d/transitions";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";
import { Card, Letter, Notebook } from "./props";

export const FPS = 30;

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  letterIn: 30,
  toRouter: [50, 110],
  routerAsk: 115,
  plateLook: [125, 205], // router points at the shop's house number
  back: [210, 260],
  askEnd: 310, // Ask why → Pin it down
  heroBook: 320,
  lookup: [340, 385],
  miss: 392,
  resIn: 450,
  q1: [475, 535],
  unsure: [560, 650],
  addrIn: 650, // read the name from the right, like an address
  addrSplit: [690, 720],
  addrLabels: [745, 770, 795], // 根, 管理處, 主人 (right to left)
  addrOut: [835, 855],
  rootIn: 860,
  q2: [880, 930],
  a2: [955, 1010],
  tldIn: 1020,
  q3: [1040, 1090],
  a3: [1115, 1170],
  authIn: 1180,
  q4: [1200, 1250],
  a4: [1275, 1330],
  write: [1345, 1385],
  a5: [1395, 1450],
  fill: 1452,
  send: [1500, 1600],
  nbIn: 1630,
  q6: [1650, 1690],
  hit: 1698,
  a6: [1720, 1770],
  move: [1790, 1825], // the shop moves: new house number
  nbLetterIn: 1890,
  nbSend: [1900, 1960], // the neighbour's letter, old number, to the router
  bounce: 1968, // no such number
  nbOut: [2000, 2015],
  ttl: [2025, 2100],
  erase: [2104, 2120],
  reQ: [2130, 2170],
  reA: [2185, 2230],
  rewrite: [2235, 2265],
  fakeIn: 2300,
  q7: [2310, 2360], // the hero asks again; the router intercepts
  fakeCard: [2375, 2425],
  fakeFill: 2427,
  fsend: [2450, 2510],
  flock: [2520, 2570],
  realSeal: 2585, // the real shop's stamped lock, for comparison
  check: 2595,
  cross: 2625,
  out: [2680, 2700],
  summary: 2710,
};

// The story holds still here while something else plays over it. `cut` is how
// far into the hold the frame is covered (0 = never).
const { blind, blocks, lens } = TRANSITIONS;
const HOLDS = [
  { at: T.askEnd, len: 56, cut: 2 + lens.cut }, // the lens: Ask why → Pin it down
  { at: T.nbIn, len: 100, cut: 0 }, // the key point card
  { at: T.move[0] - 10, len: 48, cut: 2 + blind.cut }, // the blind: a few days later
];
const [TO_PIN, KEY_POINT, DAYS_LATER] = HOLDS;
const HELD = HOLDS.reduce((sum, h) => sum + h.len, 0);
// Story beat → frame of the stage scene. A beat right at a hold comes after it.
const on = (t: number) => HOLDS.reduce((sum, h) => (t >= h.at ? sum + h.len : sum), t);
const holdAt = (h: (typeof HOLDS)[number]) => on(h.at) - h.len; // the hold's first frame
// Captions end when the frame is covered.
const until = (t: number) => {
  const hold = HOLDS.find((h) => h.at === t);
  return hold ? holdAt(hold) + hold.cut : on(t);
};
// Frame of the stage scene → story beat.
const beatAt = (frame: number) => {
  let held = 0;
  for (const h of HOLDS) {
    if (frame < h.at + held) break;
    if (frame < h.at + held + h.len) return h.at;
    held += h.len;
  }
  return frame - held;
};

const LEN = {
  intro: HERO_OPENER_FRAMES, // channel opener
  hook: 210 + 18, // address bar (after the opener has opened onto it): where is shop.example?
  stage: 2890 + HELD, // the story (ask + pin it down + summary)
  build: 450, // nslookup + dig +trace
  end: 180,
};
const ORDER = ["intro", "hook", "stage", "build", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const DNS_FRAMES = total;

const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + 18;
const S0 = AT.stage;
const st = (from: number, to: number, label: string, text: string): Caption => ({
  from: S0 + on(from),
  to: S0 + until(to),
  label,
  text,
});
const ASK = "// Ask why";
const PIN = "// Pin it down";
const CAPTIONS: Caption[] = [
  { from: H0, to: H0 + 105, label: ASK, text: "每天打網址、按 Enter\n網頁就跑出來了" },
  { from: H0 + 105, to: S0, label: ASK, text: "可是電腦怎麼知道\nshop.example 在「哪裡」？" },
  st(0, T.routerAsk, ASK, "把連線想成「寄信」\n電腦要寄給 shop.example"),
  st(T.routerAsk, 210, ASK, "路由器只認門口的「門牌號碼」\n也就是 IP 位址"),
  st(210, T.askEnd, ASK, "所以要先把「名字」\n換成「門牌號碼」"),
  st(T.askEnd, T.resIn, PIN, "電腦先翻自己的「筆記本」\n（本機快取）……沒有"),
  st(T.resIn, T.unsure[0], PIN, "只好打給「查號台」\n（DNS 解析器）"),
  st(T.unsure[0], T.addrIn, PIN, "查號台也不知道\n但它知道怎麼「一層一層」問"),
  st(T.addrIn, 745, PIN, "網址要「從右邊讀」\n像地址：國家 → 城市 → 門牌"),
  st(745, T.rootIn, PIN, "最右邊藏了一個點「.」\n這次沒有線索，就從「根」開始"),
  st(T.rootIn, T.tldIn, PIN, "「根」只管最右邊：\n.example？去問管理處"),
  st(T.tldIn, T.authIn, PIN, "「.example 管理處」：\nshop？去問它的 DNS 主機"),
  st(T.authIn, 1340, PIN, "「shop 的 DNS 主機」：\n門牌是 203.0.113.10"),
  st(1340, 1480, PIN, "查號台把答案抄進「筆記本」\n再回報給電腦"),
  st(1480, T.nbIn, PIN, "有了門牌號碼\n信就「送得到」了"),
  st(T.nbIn, DAYS_LATER.at, PIN, "隔壁也問 shop.example？\n查號台翻筆記本，「秒回」"),
  st(DAYS_LATER.at, 1880, PIN, "過幾天，商店「搬家」了\n換了新門牌 203.0.113.20"),
  st(1880, T.ttl[0], PIN, "可是筆記還記著「舊門牌」\n隔壁的信送不到"),
  st(T.ttl[0], 2125, PIN, "每筆筆記都有「沙漏」（TTL）\n漏完就擦掉"),
  st(2125, T.fakeIn, PIN, "重問一次，拿到新門牌\n所以搬家後要等一下才「找得到」"),
  st(T.fakeIn, 2440, PIN, "要是路上有人「搶先回答」\n給你假門牌呢？"),
  st(2440, T.realSeal - 5, PIN, "照著假門牌\n信送到了「假商店」"),
  st(T.realSeal - 5, T.summary, PIN, "真商店有憑證「印章」\n這把鎖沒有，先別進去"),
  { from: AT.build, to: AT.build + 140, label: "// Build it", text: "故事裡的 shop.example 是範例\n現實拿「example.com」試試" },
  { from: AT.build + 140, to: AT.end, label: "// Build it", text: "Windows 輸入「nslookup」\nMac 輸入「dig +trace」" },
];

// ---------------------------------------------------------------------------
// Intro + hook
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - 18);
  const url = "https://shop.example";
  const typed = Math.floor(interpolate(f, [8, 38], [0, url.length], clamp));
  const enter = Math.sin(fade(f, 50, 62) * Math.PI);
  const wonder = f >= 105;
  return (
    <Scene duration={LEN.hook + XFADE}>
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
        <Padlock size={56} seal />
        <div style={{ fontFamily: FONTS.mono, fontWeight: 500, fontSize: 44, color: COLORS.fg, whiteSpace: "pre" }}>
          {url.slice(0, typed)}
        </div>
      </div>
      {/* the Enter key */}
      <div
        style={{
          position: "absolute",
          top: 970,
          right: 110,
          padding: "14px 30px",
          borderRadius: 16,
          border: `3px solid ${COLORS.border}`,
          backgroundColor: enter ? COLORS.accent : COLORS.surface,
          color: enter ? COLORS.onAccent : COLORS.fg,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 34,
          transform: `translateY(${enter * 8}px)`,
          opacity: fade(f, 40, 48),
        }}
      >
        Enter ⏎
      </div>
      {/* the name, pulled out: where does it live? */}
      {wonder && (
        <div
          style={{
            position: "absolute",
            top: 1060,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${pop(f, 110)})`,
          }}
        >
          <Card text="shop.example 住在哪？" size={34} />
        </div>
      )}
      {/* walks off to his place on the stage */}
      <Hero3D
        {...lerp({ x: 540, y: 1470 }, HERO, prog(f, [182, 208]), 60)}
        size={200 + (HERO_SIZE - 200) * prog(f, [182, 208])}
        beats={[[0, "calm"], [18 + 105, "wonder"]]}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 200, y: 700 };
const HERO_SIZE = 130;
// What he feels, by story beat.
const MOODS: [number, Mood][] = [
  [0, "wonder"], [T.letterIn, "calm"], [T.routerAsk, "wonder"], [T.askEnd, "calm"], [T.miss, "worried"], [T.resIn, "plain"],
  [T.fill, "happy"], [T.nbIn, "calm"], [T.fakeIn, "wonder"], [T.cross, "alarmed"],
];
const HNB = { x: 455, y: 700 };
const ROUTER = { x: 200, y: 1090 };
const RES = { x: 540, y: 1010 };
const RNB = { x: 560, y: 1225 };
const ROOT = { x: 880, y: 760 };
const TLD = { x: 880, y: 1030 };
const AUTH = { x: 880, y: 1300 };
const NB = { x: 880, y: 1585 };
const SHOP = { x: 560, y: 1640 };
const FAKE = { x: 200, y: 1640 };
const ADDR = { x: 540, y: 1440 };
const ANSWER = "203.0.113.10";
const NEW_IP = "203.0.113.20";
const FAKE_IP = "198.51.100.66";

// where a card sits when a character holds it
const hand = (p: XY, dx = 0): XY => ({ x: p.x + dx, y: p.y + 150 });
const LETTER_HOME = { x: HERO.x, y: HERO.y + 150 };
const LETTER_ROUTER = { x: ROUTER.x, y: ROUTER.y + 150 };

// "shop.example." read from the right: each part belongs to one server.
const PARTS = [
  { text: "shop", owner: "DNS 主機", joined: -150, split: -270 },
  { text: ".", owner: "", joined: -40, split: -120 },
  { text: "example", owner: "管理處", joined: 85, split: 60 },
  { text: ".", owner: "根", joined: 210, split: 300 },
];
const MINI = { x: 560, y: 455, scale: 0.6 };
// Which part is being asked about right now (index into PARTS), or null.
const activePart = (f: number): number | null => {
  const within = (a: number[], b: number[]) => f >= a[0] - 6 && f < b[1] + 8;
  if (within(T.q2, T.a2)) return 3;
  if (within(T.q3, T.a3)) return 2;
  if (within(T.q4, T.a4) || within(T.reQ, T.reA)) return 0;
  return null;
};
// Parts that don't matter right now (cache hits, the fake answer) go dim.
const dimmed = (f: number) => inside(f, T.nbIn, T.reQ[0] - 6) || f >= T.fakeIn;

const AddressSplit: React.FC<{ f: number }> = ({ f }) => {
  const s = prog(f, T.addrSplit);
  const dock = prog(f, T.addrOut);
  const o = fade(f, T.addrIn, T.addrIn + 10) * (dimmed(f) ? 0.35 : 1);
  const arrow = fade(f, T.addrLabels[0] - 10, T.addrLabels[2] + 10) * (1 - dock);
  const labelAt = [T.addrLabels[2], 0, T.addrLabels[1], T.addrLabels[0]];
  const k = 1 - (1 - MINI.scale) * dock; // shrink while docking
  const cx = ADDR.x + (MINI.x - ADDR.x) * dock;
  const cy = ADDR.y + (MINI.y - ADDR.y) * dock;
  const active = activePart(f);
  return (
    <div style={{ opacity: o }}>
      {PARTS.map((p, i) => {
        const x = cx + (p.joined + (p.split - p.joined) * s) * k;
        const isDot = p.text === ".";
        const chip = !isDot || i === 3;
        const lit = active === i;
        return (
          <div key={i}>
            <At x={x} y={cy} scale={k * (lit ? 1.15 : 1)}>
              <div
                style={{
                  padding: chip ? `6px ${18 * s}px` : 0,
                  borderRadius: 12,
                  backgroundColor: lit ? COLORS.accent : chip ? `rgba(244,241,234,${s})` : "transparent",
                  color: lit ? COLORS.onAccent : i === 3 ? COLORS.accent : s > 0.5 && chip ? "#0E1C2C" : COLORS.fg,
                  boxShadow: lit ? `0 0 30px ${COLORS.accent}` : "none",
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 56,
                  opacity: isDot && i !== 3 ? 1 - s : 1,
                  whiteSpace: "pre",
                }}
              >
                {p.text}
              </div>
            </At>
            {p.owner && f >= labelAt[i] && (
              <At x={cx + p.split * k} y={cy + 75 * k} scale={pop(f, labelAt[i]) * k}>
                <MonoLabel size={28} color={lit ? COLORS.accent : undefined}>
                  {p.owner}
                </MonoLabel>
              </At>
            )}
          </div>
        );
      })}
      {/* read from the right */}
      <At x={ADDR.x} y={ADDR.y - 78} opacity={arrow}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, color: COLORS.accent, whiteSpace: "nowrap" }}>
          ◀ 從右邊開始讀
          <div style={{ width: 420 * arrow, height: 4, backgroundColor: COLORS.accent, borderRadius: 2 }} />
        </div>
      </At>
    </div>
  );
};

// Everything inside the dashed box is DNS: the resolver and the servers it asks.
const DnsGroup: React.FC<{ f: number }> = ({ f }) => (
  <div
    style={{
      position: "absolute",
      left: 375,
      top: 615,
      width: 670,
      height: 845,
      borderRadius: 32,
      border: `4px dashed rgba(255,255,255,0.55)`,
      opacity: fade(f, T.resIn + 15, T.resIn + 30),
    }}
  >
    <div
      style={{
        position: "absolute",
        top: -24,
        left: 30,
        padding: "4px 16px",
        borderRadius: 10,
        backgroundColor: COLORS.accent,
        color: COLORS.onAccent,
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 28,
        whiteSpace: "nowrap",
      }}
    >
      DNS
    </div>
  </div>
);

// He steps out while another piece has him: from its start until it is done.
const AWAY = [
  [holdAt(TO_PIN), holdAt(TO_PIN) + TO_PIN.cut],
  [holdAt(KEY_POINT), holdAt(KEY_POINT) + KEY_POINT.len - 12],
  [holdAt(DAYS_LATER), holdAt(DAYS_LATER) + DAYS_LATER.cut],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = beatAt(frame);
  const away = AWAY.reduce((o, [a, b]) => o + pop(frame, a) - fade(frame, b, b + 4), 0);
  const r = (a: number, b: number) => inside(f, a, b);
  const dim = 1 - fade(f, T.summary, T.summary + 15);

  // --- the hero's letter ---
  let letterXY: XY = LETTER_HOME;
  if (f < T.back[0]) letterXY = lerp(LETTER_HOME, LETTER_ROUTER, prog(f, T.toRouter));
  else if (f < T.send[0]) letterXY = lerp(LETTER_ROUTER, LETTER_HOME, prog(f, T.back));
  else if (f < T.fakeIn) letterXY = along([LETTER_HOME, LETTER_ROUTER, { x: SHOP.x, y: SHOP.y - 70 }], prog(f, T.send));
  else letterXY = along([LETTER_HOME, LETTER_ROUTER, { x: FAKE.x, y: FAKE.y - 70 }], prog(f, T.fsend));
  const letterOn = r(T.letterIn, T.send[1] + 15) || r(T.fakeCard[1], T.out[1]);
  const letterOpacity =
    f < T.fakeIn
      ? 1 - fade(f, T.send[1], T.send[1] + 15)
      : fade(f, T.fakeCard[1], T.fakeCard[1] + 8) * (1 - fade(f, T.fsend[1], T.fsend[1] + 12));
  const letterIp = f >= T.fakeIn ? (f >= T.fakeFill ? FAKE_IP : undefined) : f >= T.fill ? ANSWER : undefined;
  const letterReveal = f >= T.fakeIn ? pop(f, T.fakeFill) : pop(f, T.fill);
  const letterScale = f < T.fakeIn ? pop(f, T.letterIn) : 1;

  // --- the neighbour's letter, still using the old number ---
  const nbHome = { x: NB.x - 40, y: NB.y - 170 };
  const nbLetterXY = lerp(nbHome, LETTER_ROUTER, prog(f, T.nbSend), 60);

  // --- the shop moves house ---
  const moved = f >= (T.move[0] + T.move[1]) / 2;
  const shopHop = Math.sin(prog(f, T.move) * Math.PI);
  const plateGlow = Math.sin(fade(f, T.plateLook[0], T.plateLook[1]) * Math.PI) + Math.sin(fade(f, T.move[1], T.move[1] + 30) * Math.PI);

  // --- question / answer cards ---
  const res = hand(RES, 0);
  const cards: { span: number[]; from: XY; to: XY; text: string; accent?: boolean; arc?: number }[] = [
    { span: T.q1, from: hand(HERO, 120), to: res, text: "shop.example？", arc: 60 },
    { span: T.q2, from: res, to: hand(ROOT), text: "shop.example？", arc: 60 },
    { span: T.a2, from: hand(ROOT), to: res, text: "→ 問 .example 管理處", arc: -40 },
    { span: T.q3, from: res, to: hand(TLD), text: "shop.example？", arc: 40 },
    { span: T.a3, from: hand(TLD), to: res, text: "→ 問 shop 的 DNS 主機", arc: -40 },
    { span: T.q4, from: res, to: hand(AUTH), text: "shop.example？", arc: 40 },
    { span: T.a4, from: hand(AUTH), to: res, text: ANSWER, accent: true, arc: -40 },
    { span: T.a5, from: res, to: hand(HERO, 120), text: ANSWER, accent: true, arc: 60 },
    { span: T.q6, from: hand(NB), to: res, text: "shop.example？", arc: 40 },
    { span: T.a6, from: res, to: hand(NB), text: ANSWER, accent: true, arc: 40 },
    { span: T.reQ, from: res, to: hand(AUTH), text: "shop.example？", arc: 40 },
    { span: T.reA, from: hand(AUTH), to: res, text: NEW_IP, accent: true, arc: -40 },
    { span: T.q7, from: hand(HERO, 120), to: hand(ROUTER, 140), text: "shop.example？", arc: 30 },
    { span: T.fakeCard, from: hand(ROUTER, 140), to: hand(HERO, 120), text: FAKE_IP, arc: 40 },
  ];

  // --- the resolver's notebook entry ---
  const rewritten = f >= T.rewrite[0];
  const written = rewritten ? prog(f, T.rewrite) : prog(f, T.write);
  const sand = rewritten ? 1 : 1 - prog(f, T.ttl);
  const erased = rewritten ? 0 : fade(f, T.erase[0], T.erase[1]);
  const lit = Math.sin(fade(f, T.hit - 6, T.hit + 24) * Math.PI);
  const entry = `shop.example → ${rewritten ? NEW_IP : ANSWER}`;

  // --- faces ---
  const routerFace = r(T.toRouter[1] - 5, T.back[0])
    ? "(・_・?)"
    : r(T.send[0] + 20, T.send[0] + 60)
      ? "(・ω・)b"
      : r(T.nbSend[1] - 5, T.nbOut[1])
        ? "(・_・?)"
        : r(T.q7[0], T.fsend[1])
          ? "(｀∀´)Ψ"
          : "(・_・)";
  const resFace = r(T.q1[1], T.rootIn)
    ? "(・_・;)"
    : r(T.write[0] - 5, T.write[1] + 5) || r(T.rewrite[0] - 5, T.rewrite[1] + 5)
      ? "(｀・ω・)"
      : r(T.hit - 4, T.a6[1])
        ? "(・ω・)b"
        : "(・ω・)";
  const answering = (...spans: number[][]) => (spans.some((s) => r(s[0] - 15, s[1])) ? "(・ω・)" : "(・_・)");
  const nbFace =
    f < T.a6[1] ? "(・_・?)" : r(T.bounce, T.rewrite[1]) ? "(・_・;)" : "(＾▽＾)";

  // --- the fake shop's padlock, and the real one to compare ---
  const flockXY = lerp({ x: FAKE.x + 120, y: FAKE.y - 130 }, { x: HERO.x + 150, y: HERO.y + 30 }, prog(f, T.flock));
  const realXY = { x: flockXY.x + 200, y: flockXY.y };
  const outT = fade(f, T.out[0], T.out[1]);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        {/* cast */}
        <div style={{ opacity: pop(f, 6) }}>
          <Bystander {...ROUTER} label="路由器" face={routerFace} />
        </div>
        <div style={{ opacity: fade(f, 14, 24) }}>
          <Shop {...SHOP} name="shop.example" plate={moved ? NEW_IP : ANSWER} plateGlow={plateGlow} hop={shopHop} />
        </div>
        {f >= T.resIn && (
          <div style={{ opacity: pop(f, T.resIn) }}>
            <Bystander {...RES} label="查號台（DNS 解析器）" face={resFace} />
          </div>
        )}
        {f >= T.write[0] - 10 && (
          <At {...RNB} scale={pop(f, T.write[0] - 10)}>
            <Notebook title="查號台的筆記本" width={440} rows={[{ text: entry, write: written, sand, erase: erased, lit }]} />
          </At>
        )}
        {f >= T.rootIn && (
          <div style={{ opacity: pop(f, T.rootIn) }}>
            <Bystander {...ROOT} label="根伺服器" face={answering(T.a2)} tag="." />
          </div>
        )}
        {f >= T.tldIn && (
          <div style={{ opacity: pop(f, T.tldIn) }}>
            <Bystander {...TLD} label=".example 管理處" face={answering(T.a3)} tag="example" />
          </div>
        )}
        {f >= T.authIn && (
          <div style={{ opacity: pop(f, T.authIn) }}>
            <Bystander {...AUTH} label="shop 的 DNS 主機" face={answering(T.a4, T.reA)} tag="shop" />
          </div>
        )}
        {f >= T.nbIn && (
          <div style={{ opacity: pop(f, T.nbIn) }}>
            <Bystander {...NB} label="隔壁鄰居" face={nbFace} />
          </div>
        )}
        {f >= T.fakeIn + 10 && (
          <div style={{ opacity: pop(f, T.fakeIn + 10) * (1 - outT) }}>
            <Shop {...FAKE} name="shop.example" plate={FAKE_IP} />
            <At x={FAKE.x} y={FAKE.y + 110}>
              <MonoLabel size={22} color={COLORS.muted}>
                假的
              </MonoLabel>
            </At>
          </div>
        )}

        {f >= T.addrIn && <AddressSplit f={f} />}
        {f >= T.resIn + 15 && <DnsGroup f={f} />}

        <Hero3D
          {...HERO}
          size={HERO_SIZE}
          beats={MOODS.map(([t, mood]) => [on(t), mood] as const)}
          tricks={[
            [on(T.lookup[0]), on(T.miss), "search"], // leafs through his notebook
            [on(T.unsure[0]), on(T.addrIn), "loading"], // waits for the resolver
          ]}
          opacity={Math.max(0, 1 - away)}
        />

        {/* the hero's own notebook (local cache): empty */}
        {r(T.heroBook, T.resIn + 20) && (
          <At {...HNB} scale={pop(f, T.heroBook)} opacity={1 - fade(f, T.resIn, T.resIn + 20)}>
            <div style={{ position: "relative" }}>
              <Notebook title="電腦的筆記本" width={240} rows={[]} empty={f >= T.lookup[0] ? "（沒有記錄）" : ""} />
              {f >= T.miss && (
                <div style={{ position: "absolute", right: -20, top: -20, transform: `scale(${pop(f, T.miss)})` }}>
                  <Cross size={64} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}

        {/* the router only reads house numbers */}
        {r(T.routerAsk, T.back[0] + 10) && (
          <At x={ROUTER.x + 230} y={ROUTER.y - 40} scale={pop(f, T.routerAsk)} opacity={1 - fade(f, T.back[0], T.back[0] + 10)}>
            <Card text="門牌號碼呢？" />
          </At>
        )}

        {/* the hero's letter */}
        {letterOn && (
          <At {...letterXY} scale={letterScale * 0.9} opacity={letterOpacity}>
            <Letter ip={letterIp} reveal={letterReveal} ipColor={f >= T.fakeIn ? COLORS.muted : undefined} />
          </At>
        )}

        {/* the neighbour's letter bounces: that number is empty now */}
        {r(T.nbLetterIn, T.nbOut[1]) && (
          <At
            x={nbLetterXY.x}
            y={nbLetterXY.y + fade(f, T.nbOut[0], T.nbOut[1]) * 70}
            scale={pop(f, T.nbLetterIn) * 0.8}
            opacity={1 - fade(f, T.nbOut[0], T.nbOut[1])}
          >
            <div style={{ position: "relative" }}>
              <Letter ip={ANSWER} />
              {f >= T.bounce && (
                <div style={{ position: "absolute", left: 95, top: 30, transform: `scale(${pop(f, T.bounce)})` }}>
                  <Cross size={80} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}
        {r(T.bounce, T.nbOut[1]) && (
          <At x={ROUTER.x + 240} y={ROUTER.y - 40} scale={pop(f, T.bounce)} opacity={1 - fade(f, T.nbOut[0], T.nbOut[1])}>
            <Card text="這個門牌沒有店" />
          </At>
        )}

        {/* cards in flight */}
        {cards.map((c, i) =>
          r(c.span[0] - 6, c.span[1] + 8) ? (
            <At
              key={i}
              {...lerp(c.from, c.to, prog(f, c.span), c.arc ?? 0)}
              scale={pop(f, c.span[0] - 6)}
              opacity={1 - fade(f, c.span[1], c.span[1] + 8)}
            >
              <Card text={c.text} accent={c.accent} />
            </At>
          ) : null,
        )}

        {/* the real shop's lock carries the CA stamp; the fake one doesn't */}
        {r(T.realSeal, T.out[1]) && (
          <At x={realXY.x} y={realXY.y} scale={pop(f, T.realSeal)} opacity={(1 - outT) * 0.95}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <Padlock size={90} seal />
              <MonoLabel size={20} color={COLORS.muted}>
                真的：有印章
              </MonoLabel>
            </div>
          </At>
        )}
        {r(T.flock[0], T.out[1]) && (
          <At
            x={flockXY.x}
            y={flockXY.y + outT * 80}
            scale={pop(f, T.flock[0]) * (1 + Math.sin(fade(f, T.check, T.check + 20) * Math.PI) * 0.15)}
            opacity={1 - outT}
          >
            <div style={{ position: "relative" }}>
              <Padlock size={110} open={1} missingSeal />
              {f >= T.cross && (
                <div style={{ position: "absolute", left: 14, top: 36, transform: `scale(${pop(f, T.cross)})` }}>
                  <Cross size={84} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}
      </AbsoluteFill>

      {f >= T.summary && <Summary frame={f - T.summary} />}

      {/* the answer in one line, halfway through */}
      <Sequence from={holdAt(KEY_POINT)} durationInFrames={KEY_POINT.len}>
        <KeyPoint />
      </Sequence>
    </AbsoluteFill>
  );
};

const KeyPoint: React.FC = () => {
  const f = useCurrentFrame();
  const end = KEY_POINT.len;
  // The stage is hidden before the card comes in, and stays so until it left.
  return (
    <AbsoluteFill style={{ opacity: Math.min(fade(f, 0, 6), 1 - fade(f, end - 8, end)) }}>
      <BrandBackground />
      <Sequence from={6} style={{ opacity: 1 - fade(f, end - 16, end - 8) }}>
        <HeroPoint text={"DNS 把好記的「名字」\n換成「門牌號碼」"} act="cheer" />
      </Sequence>
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "先翻自己的筆記本", detail: "本機快取" },
  { n: "2", title: "問查號台", detail: "DNS 解析器" },
  { n: "3", title: "根 → 管理處 → DNS 主機", detail: "都是 DNS 伺服器，一層指一層" },
  { n: "4", title: "記下來，附沙漏", detail: "TTL 漏完再重問（搬家要等）" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>
        按下 Enter 之後
      </div>
    </div>
    <HeroSitting x={770} ground={232} at={20} from={frame} />
    <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 32 }}>
      {SUMMARY.map((row, i) => (
        <div
          key={row.n}
          style={{
            opacity: fade(frame, 16 + i * 20, 28 + i * 20),
            display: "flex",
            alignItems: "center",
            gap: 34,
            padding: "32px 40px",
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
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 40,
              flexShrink: 0,
            }}
          >
            {row.n}
          </div>
          <div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 50, color: COLORS.fg }}>{row.title}</div>
            <div style={{ marginTop: 6, fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted }}>{row.detail}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Build it: the same chain, for real, in dig +trace (trimmed)
// ---------------------------------------------------------------------------
// Build it: real output from a Windows nslookup (the home router's name and
// address replaced with generic ones), then the same chain in dig +trace.
const CMD = "$ nslookup example.com";
const OUTPUT = [
  "Server:   router.home",
  "Address:  192.168.1.1",
  " ",
  "Non-authoritative answer:",
  "Name:     example.com",
  "Address:  104.20.23.154",
  " ",
  "$ dig +trace example.com      # Mac",
  ".            IN  NS  a.root-servers.net.",
  "com.         IN  NS  a.gtld-servers.net.",
  "example.com. IN  A   104.20.23.154",
];
const CALLOUTS = [
  { line: 0, at: 150, tag: "Server", text: "你的「查號台」（家裡路由器代問）" },
  { line: 3, at: 200, tag: "Non-auth", text: "由查號台代答（剛查的或筆記本）" },
  { line: 5, at: 250, tag: "Address", text: "這就是「門牌號碼」" },
  { line: 8, at: 320, tag: "NS", text: "一層一層問：根 → com" },
  { line: 10, at: 375, tag: "IN A", text: "DNS 主機給出「門牌號碼」" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  { ...OPENER_SOUND, length: 135 },
  { file: lens.sound, at: S0 + holdAt(TO_PIN) + 2, volume: 0.6, length: 78 },
  { file: "point.wav", at: S0 + holdAt(KEY_POINT) + 6, volume: 0.6, length: 54 },
  { file: blind.sound, at: S0 + holdAt(DAYS_LATER) + 2, volume: 0.6, length: 66 },
  { file: blocks.sound, at: AT.build - blocks.cut, volume: 0.6, length: 72 },
  { file: blind.sound, at: AT.end - blind.cut, volume: 0.6, length: 66 },
  { file: "end.wav", at: AT.end + 6, volume: 0.6, length: 120 },
  { file: "click.wav", at: H0 + 52, volume: 0.6 }, // Enter
  { file: "pop.wav", at: H0 + 110, volume: 0.4 }, // where is it?
  { file: "pop.wav", at: S0 + on(T.letterIn), volume: 0.4 },
  { file: "alert.wav", at: S0 + on(T.routerAsk), volume: 0.35 }, // router confused
  { file: "pop.wav", at: S0 + on(T.heroBook), volume: 0.4 },
  { file: "alert.wav", at: S0 + on(T.miss), volume: 0.35 }, // cache miss
  { file: "pop.wav", at: S0 + on(T.resIn), volume: 0.4 },
  { file: "click.wav", at: S0 + on(T.addrSplit[0]), volume: 0.5 }, // name splits
  { file: "pop.wav", at: S0 + on(T.addrLabels[0]), volume: 0.3 },
  { file: "pop.wav", at: S0 + on(T.addrLabels[1]), volume: 0.3 },
  { file: "pop.wav", at: S0 + on(T.addrLabels[2]), volume: 0.3 },
  { file: "pop.wav", at: S0 + on(T.rootIn), volume: 0.35 },
  { file: "pop.wav", at: S0 + on(T.tldIn), volume: 0.35 },
  { file: "pop.wav", at: S0 + on(T.authIn), volume: 0.35 },
  { file: "confirm.wav", at: S0 + on(T.a4[1]), volume: 0.45 }, // got the number
  { file: "click.wav", at: S0 + on(T.write[0]), volume: 0.5 }, // written down
  { file: "success.wav", at: S0 + on(T.fill), volume: 0.4 }, // letter addressed
  { file: "confirm.wav", at: S0 + on(T.hit), volume: 0.45 }, // instant answer
  { file: "pop.wav", at: S0 + on(T.move[0]), volume: 0.4 }, // shop moves
  { file: "alert.wav", at: S0 + on(T.bounce), volume: 0.4 }, // old number bounces
  { file: "click.wav", at: S0 + on(T.erase[0]), volume: 0.5 }, // TTL expired
  { file: "confirm.wav", at: S0 + on(T.reA[1]), volume: 0.45 }, // new number
  { file: "alert.wav", at: S0 + on(T.fakeCard[0]), volume: 0.35 }, // fake answer
  { file: "alert.wav", at: S0 + on(T.cross), volume: 0.4 }, // no stamp
  { file: "success.wav", at: S0 + on(T.summary) + 10, volume: 0.4 },
  { file: "confirm.wav", at: AT.build + 250, volume: 0.45 },
];

// The track was made for an earlier cut of this episode (66 + 210 + 2890 + 450
// frames before the end card), so each part starts at its own place in it.
const WAS = { hook: 66, stage: 276, build: 3166, end: 3616 };
const CUES = [
  { at: 0, from: 0 },
  { at: H0, from: WAS.hook },
  { at: S0, from: WAS.stage },
  ...HOLDS.map((h) => ({ at: S0 + on(h.at), from: WAS.stage + h.at })),
  { at: AT.build, from: WAS.build },
  { at: AT.end, from: WAS.end },
];

export const DnsShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + until(T.askEnd), build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="dns-bgm.wav" // scripts/make-dns-bgm.py (synthesized, free to use)
    cues={CUES}
    sfx={SFX}
    hero3d
    cuts={
      <>
        <Sequence from={AT.hook - IRIS_CUT} durationInFrames={IRIS_FRAMES}>
          <HeroIris {...OPENER_HERO} />
        </Sequence>
        {[
          { ...lens, at: S0 + until(T.askEnd) },
          { ...blind, at: S0 + until(DAYS_LATER.at) },
          { ...blocks, at: AT.build },
          { ...blind, at: AT.end },
        ].map(({ Piece, ...t }) => (
          <Sequence key={t.at} from={t.at - t.cut} durationInFrames={t.frames}>
            <Piece />
          </Sequence>
        ))}
      </>
    }
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={2} title={"打網址，電腦怎麼知道\n要去「哪裡」？"} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.build} durationInFrames={LEN.build}>
      <TerminalCallouts
        duration={LEN.build + XFADE}
        cmd={CMD}
        output={OUTPUT}
        callouts={CALLOUTS}
        layout={{
          inset: 40,
          fontSize: 27,
          lineHeight: 1.55,
          pad: 26,
          padY: [24, 30],
          calloutTop: 1090,
          calloutGap: 16,
          calloutPadY: 20,
          tagWidth: 150,
          dimComments: false,
        }}
      />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="電腦怎麼找到網站？"
        titleSize={84}
        subtitle="問 DNS：一層一層把名字換成門牌號碼"
        chips={["筆記本", "查號台", "一層一層問"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
