// "打網址，電腦怎麼知道要去哪裡？" — Ask why #02, a story Short about DNS.
// Same world as #01: the orange dot, shop.example, the router.
// Ask why (a letter with only a name can't be delivered) → Pin it down (own
// notebook → resolver → root → .example → the owner; the resolver writes it
// down with an hourglass; a neighbour gets it instantly; the hourglass runs
// out; a fake answer is caught by #01's certificate stamp) → Build it
// (dig +trace) → end card. All timing is in frames at 30fps.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Cross, Padlock } from "../https-lock/props";
import { along, clamp, fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { At, Bystander, Hero, Shop } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { EpisodeOpener, OPENER_FRAMES } from "../../story/EpisodeOpener";
import { StoryShort } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";
import { Card, Letter, Notebook } from "./props";

export const FPS = 30;

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  letterIn: 30,
  toRouter: [50, 110],
  routerAsk: 115,
  back: [210, 260],
  askEnd: 310, // Ask why → Pin it down
  heroBook: 320,
  lookup: [340, 385],
  miss: 392,
  resIn: 450,
  q1: [475, 535],
  unsure: [560, 680],
  rootIn: 680,
  q2: [700, 750],
  a2: [775, 830],
  tldIn: 840,
  q3: [860, 910],
  a3: [935, 990],
  authIn: 1000,
  q4: [1020, 1070],
  a4: [1095, 1150],
  write: [1165, 1205],
  a5: [1215, 1270],
  fill: 1272,
  send: [1320, 1420],
  nbIn: 1450,
  q6: [1470, 1510],
  hit: 1518,
  a6: [1540, 1590],
  ttl: [1615, 1700],
  erase: [1704, 1722],
  fakeIn: 1820,
  fakeCard: [1850, 1900],
  fakeFill: 1902,
  fsend: [1925, 1985],
  flock: [1995, 2045],
  check: 2050,
  cross: 2078,
  out: [2120, 2140],
  summary: 2150,
};

const LEN = {
  intro: OPENER_FRAMES, // channel opener
  hook: 210, // address bar: where is shop.example?
  stage: 2330, // the story (ask + pin it down + summary)
  build: 360, // dig +trace
  end: 180,
};
const ORDER = ["intro", "hook", "stage", "build", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const DNS_FRAMES = total;

const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook;
const S0 = AT.stage;
const st = (from: number, to: number, label: string, text: string): Caption => ({
  from: S0 + from,
  to: S0 + to,
  label,
  text,
});
const ASK = "// Ask why";
const PIN = "// Pin it down";
const CAPTIONS: Caption[] = [
  { from: H0, to: H0 + 105, label: ASK, text: "每天打網址、按 Enter\n網頁就跑出來了" },
  { from: H0 + 105, to: S0, label: ASK, text: "可是電腦怎麼知道\nshop.example 在「哪裡」？" },
  st(0, T.routerAsk, ASK, "小點寫了一封信\n要寄給 shop.example"),
  st(T.routerAsk, 210, ASK, "路由器問：門牌號碼呢？\n網路只認「IP 位址」"),
  st(210, T.askEnd, ASK, "所以要先把「名字」\n換成「門牌號碼」"),
  st(T.askEnd, T.resIn, PIN, "小點先翻自己的「筆記本」\n（本機快取）……沒有"),
  st(T.resIn, T.unsure[0], PIN, "只好打給「查號台」\n（DNS 解析器）"),
  st(T.unsure[0], T.rootIn, PIN, "查號台也不知道\n但它知道從「最上面」問起"),
  st(T.rootIn, T.tldIn, PIN, "「根伺服器」：\n.example 的事，去問管理處"),
  st(T.tldIn, T.authIn, PIN, "「.example 管理處」：\nshop.example？去問主人"),
  st(T.authIn, 1160, PIN, "「shop.example 的主人」：\n門牌是 203.0.113.10"),
  st(1160, 1300, PIN, "查號台把答案抄進「筆記本」\n再回報給小點"),
  st(1300, T.nbIn, PIN, "有了門牌號碼\n信就「送得到」了"),
  st(T.nbIn, T.ttl[0], PIN, "隔壁也問 shop.example？\n查號台翻筆記本，「秒回」"),
  st(T.ttl[0], 1725, PIN, "每筆筆記都有「沙漏」（TTL）\n時間到就擦掉，下次重問"),
  st(1725, T.fakeIn, PIN, "所以網站搬家後\n要等一下大家才「找得到」"),
  st(T.fakeIn, 1960, PIN, "要是有人搶先\n回你一個「假門牌」呢？"),
  st(1960, T.summary, PIN, "到了門口，對方拿不出\n#01 的「憑證印章」：不進去"),
  { from: AT.build, to: AT.end, label: "// Build it", text: "自己查一次：\n終端機輸入 dig +trace" },
];

// ---------------------------------------------------------------------------
// Intro + hook
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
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
      <Hero
        x={540}
        y={1400}
        face={wonder ? "(・_・?)" : "(・ω・)"}
        tilt={wonder ? 8 : 0}
        squash={fade(f, 105, 109) - fade(f, 109, 118)}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 200, y: 700 };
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
const ANSWER = "203.0.113.10";
const FAKE_IP = "198.51.100.66";

// where a card sits when a character holds it
const hand = (p: XY, dx = 0): XY => ({ x: p.x + dx, y: p.y + 150 });
const LETTER_HOME = { x: HERO.x, y: HERO.y + 150 };
const LETTER_ROUTER = { x: ROUTER.x, y: ROUTER.y + 150 };

const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const r = (a: number, b: number) => inside(f, a, b);
  const dim = 1 - fade(f, T.summary, T.summary + 15);

  // --- the letter ---
  let letterXY: XY = LETTER_HOME;
  if (f < T.back[0]) letterXY = lerp(LETTER_HOME, LETTER_ROUTER, prog(f, T.toRouter));
  else if (f < T.send[0]) letterXY = lerp(LETTER_ROUTER, LETTER_HOME, prog(f, T.back));
  else if (f < T.fakeIn) letterXY = along([LETTER_HOME, LETTER_ROUTER, { x: SHOP.x, y: SHOP.y - 70 }], prog(f, T.send));
  else letterXY = along([LETTER_HOME, LETTER_ROUTER, { x: FAKE.x, y: FAKE.y - 70 }], prog(f, T.fsend));
  const letterOn =
    r(T.letterIn, T.send[1] + 15) || r(T.fakeCard[1], T.out[1]);
  const letterOpacity =
    f < T.fakeIn
      ? 1 - fade(f, T.send[1], T.send[1] + 15)
      : fade(f, T.fakeCard[1], T.fakeCard[1] + 8) * (1 - fade(f, T.fsend[1], T.fsend[1] + 12));
  const letterIp = f >= T.fakeIn ? (f >= T.fakeFill ? FAKE_IP : undefined) : f >= T.fill ? ANSWER : undefined;
  const letterReveal = f >= T.fakeIn ? pop(f, T.fakeFill) : pop(f, T.fill);
  const letterScale = f < T.fakeIn ? pop(f, T.letterIn) : 1;

  // --- question / answer cards: [span, from, to, text, accent] ---
  const res = hand(RES, 0);
  const cards: { span: number[]; from: XY; to: XY; text: string; accent?: boolean; arc?: number }[] = [
    { span: T.q1, from: hand(HERO, 120), to: res, text: "shop.example？", arc: 60 },
    { span: T.q2, from: res, to: hand(ROOT), text: "shop.example？", arc: 60 },
    { span: T.a2, from: hand(ROOT), to: res, text: "→ 問 .example 管理處", arc: -40 },
    { span: T.q3, from: res, to: hand(TLD), text: "shop.example？", arc: 40 },
    { span: T.a3, from: hand(TLD), to: res, text: "→ 問 shop 的主人", arc: -40 },
    { span: T.q4, from: res, to: hand(AUTH), text: "shop.example？", arc: 40 },
    { span: T.a4, from: hand(AUTH), to: res, text: ANSWER, accent: true, arc: -40 },
    { span: T.a5, from: res, to: hand(HERO, 120), text: ANSWER, accent: true, arc: 60 },
    { span: T.q6, from: hand(NB), to: res, text: "shop.example？", arc: 40 },
    { span: T.a6, from: res, to: hand(NB), text: ANSWER, accent: true, arc: 40 },
    { span: T.fakeCard, from: hand(ROUTER, 140), to: hand(HERO, 120), text: FAKE_IP, arc: 40 },
  ];

  // --- the resolver's notebook entry ---
  const written = prog(f, T.write);
  const sand = 1 - prog(f, T.ttl);
  const erased = fade(f, T.erase[0], T.erase[1]);
  const lit = Math.sin(fade(f, T.hit - 6, T.hit + 24) * Math.PI);

  // --- faces ---
  const heroFace =
    f < T.routerAsk
      ? "(・ω・)"
      : f < T.askEnd
        ? "(・_・?)"
        : f < T.miss
          ? "(・_・)"
          : f < T.resIn
            ? "(・_・;)"
            : f < T.fill
              ? "(・_・)"
              : f < T.nbIn
                ? "(＾▽＾)"
                : f < T.fakeIn
                  ? "(・ω・)"
                  : f < T.cross
                    ? "(・_・?)"
                    : "(¬_¬)";
  const heroSquash =
    fade(f, T.fill, T.fill + 4) - fade(f, T.fill + 4, T.fill + 13) +
    fade(f, T.cross, T.cross + 4) - fade(f, T.cross + 4, T.cross + 13);
  const letterAtRouter = f < T.fakeIn ? r(T.send[0] + 20, T.send[0] + 60) : false;
  const routerFace = r(T.toRouter[1] - 5, T.back[0])
    ? "(・_・?)"
    : letterAtRouter
      ? "(・ω・)b"
      : r(T.fakeIn, T.fsend[1])
        ? "(｀∀´)Ψ"
        : "(・_・)";
  const resFace = r(T.q1[1], T.rootIn)
    ? "(・_・;)"
    : r(T.write[0] - 5, T.write[1] + 5)
      ? "(｀・ω・)"
      : r(T.hit - 4, T.a6[1])
        ? "(・ω・)b"
        : "(・ω・)";
  const answering = (span: number[]) => (r(span[0] - 15, span[1]) ? "(・ω・)" : "(・_・)");

  // --- fake shop's padlock coming back ---
  const flockXY = lerp({ x: FAKE.x + 120, y: FAKE.y - 130 }, { x: HERO.x + 150, y: HERO.y + 30 }, prog(f, T.flock));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        {/* cast */}
        <div style={{ opacity: pop(f, 6) }}>
          <Bystander {...ROUTER} label="路由器" face={routerFace} />
        </div>
        <div style={{ opacity: fade(f, 14, 24) }}>
          <Shop {...SHOP} name="shop.example" />
        </div>
        {f >= T.resIn && (
          <div style={{ opacity: pop(f, T.resIn) }}>
            <Bystander {...RES} label="查號台（DNS）" face={resFace} />
          </div>
        )}
        {f >= T.write[0] - 10 && (
          <At {...RNB} scale={pop(f, T.write[0] - 10)}>
            <Notebook
              title="查號台的筆記本"
              width={440}
              rows={[{ text: `shop.example → ${ANSWER}`, write: written, sand, erase: erased, lit }]}
            />
          </At>
        )}
        {f >= T.rootIn && (
          <div style={{ opacity: pop(f, T.rootIn) }}>
            <Bystander {...ROOT} label="根伺服器 ." face={answering(T.a2)} />
          </div>
        )}
        {f >= T.tldIn && (
          <div style={{ opacity: pop(f, T.tldIn) }}>
            <Bystander {...TLD} label=".example 管理處" face={answering(T.a3)} />
          </div>
        )}
        {f >= T.authIn && (
          <div style={{ opacity: pop(f, T.authIn) }}>
            <Bystander {...AUTH} label="shop.example 主人" face={answering(T.a4)} />
          </div>
        )}
        {f >= T.nbIn && (
          <div style={{ opacity: pop(f, T.nbIn) }}>
            <Bystander {...NB} label="隔壁的小灰" face={f >= T.a6[1] ? "(＾▽＾)" : "(・_・?)"} />
          </div>
        )}
        {f >= T.fakeIn + 10 && (
          <div style={{ opacity: pop(f, T.fakeIn + 10) * (1 - fade(f, T.out[0], T.out[1])) }}>
            <Shop {...FAKE} name="shop.example" />
            <At x={FAKE.x} y={FAKE.y + 110}>
              <MonoLabel size={22} color={COLORS.muted}>
                假的
              </MonoLabel>
            </At>
          </div>
        )}

        <Hero {...HERO} face={heroFace} squash={heroSquash} tilt={heroFace === "(・_・?)" ? 8 : 0} />

        {/* the hero's own notebook (local cache): empty */}
        {r(T.heroBook, T.resIn + 20) && (
          <At {...HNB} scale={pop(f, T.heroBook)} opacity={1 - fade(f, T.resIn, T.resIn + 20)}>
            <div style={{ position: "relative" }}>
              <Notebook title="小點的筆記本" width={240} rows={[]} empty={f >= T.lookup[0] ? "（沒有記錄）" : ""} />
              {f >= T.miss && (
                <div style={{ position: "absolute", right: -20, top: -20, transform: `scale(${pop(f, T.miss)})` }}>
                  <Cross size={64} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}

        {/* router doesn't understand names */}
        {r(T.routerAsk, T.back[0] + 10) && (
          <At x={ROUTER.x + 230} y={ROUTER.y - 40} scale={pop(f, T.routerAsk)} opacity={1 - fade(f, T.back[0], T.back[0] + 10)}>
            <Card text="門牌號碼呢？" />
          </At>
        )}

        {/* the letter */}
        {letterOn && (
          <At {...letterXY} scale={letterScale * 0.9} opacity={letterOpacity}>
            <Letter ip={letterIp} reveal={letterReveal} ipColor={f >= T.fakeIn ? COLORS.muted : undefined} />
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

        {/* the fake shop's lock: no stamp */}
        {r(T.flock[0], T.out[1]) && (
          <At
            x={flockXY.x}
            y={flockXY.y + fade(f, T.out[0], T.out[1]) * 80}
            scale={pop(f, T.flock[0]) * (1 + Math.sin(fade(f, T.check, T.check + 20) * Math.PI) * 0.15)}
            opacity={1 - fade(f, T.out[0], T.out[1])}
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
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "先翻自己的筆記本", detail: "本機快取" },
  { n: "2", title: "問查號台", detail: "DNS 解析器" },
  { n: "3", title: "根 → 管理處 → 主人", detail: "一層一層問到門牌" },
  { n: "4", title: "記下來，附沙漏", detail: "TTL 到了再重問" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>
        按下 Enter 之後
      </div>
    </div>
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
const CMD = "$ dig +trace example.com";
const OUTPUT = [
  ".            518400  IN  NS  a.root-servers.net.",
  ";; from 本機的 DNS 解析器",
  "com.         172800  IN  NS  a.gtld-servers.net.",
  ";; from a.root-servers.net",
  "example.com. 172800  IN  NS  a.iana-servers.net.",
  ";; from a.gtld-servers.net",
  "example.com.   3600  IN  A   (IP 位址)",
  ";; from a.iana-servers.net",
];
const CALLOUTS = [
  { line: 0, at: 125, tag: ".", text: "從「根伺服器」開始問" },
  { line: 2, at: 170, tag: "com.", text: "根說：去問「.com 管理處」" },
  { line: 4, at: 215, tag: "IN NS", text: "管理處說：去問「主人」" },
  { line: 6, at: 260, tag: "IN A", text: "主人給出「門牌號碼」" },
  { line: 6, at: 305, tag: "3600", text: "沙漏：記住「3600 秒」" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX = [
  { file: "pop.wav", at: AT.intro + 4, volume: 0.45 },
  { file: "confirm.wav", at: AT.intro + 22, volume: 0.35 },
  { file: "click.wav", at: AT.hook + 52, volume: 0.6 }, // Enter
  { file: "pop.wav", at: AT.hook + 110, volume: 0.4 }, // where is it?
  { file: "pop.wav", at: S0 + T.letterIn, volume: 0.4 },
  { file: "alert.wav", at: S0 + T.routerAsk, volume: 0.35 }, // router confused
  { file: "pop.wav", at: S0 + T.heroBook, volume: 0.4 },
  { file: "alert.wav", at: S0 + T.miss, volume: 0.35 }, // cache miss
  { file: "pop.wav", at: S0 + T.resIn, volume: 0.4 },
  { file: "pop.wav", at: S0 + T.rootIn, volume: 0.35 },
  { file: "pop.wav", at: S0 + T.tldIn, volume: 0.35 },
  { file: "pop.wav", at: S0 + T.authIn, volume: 0.35 },
  { file: "confirm.wav", at: S0 + T.a4[1], volume: 0.45 }, // got the number
  { file: "click.wav", at: S0 + T.write[0], volume: 0.5 }, // written down
  { file: "success.wav", at: S0 + T.fill, volume: 0.4 }, // letter addressed
  { file: "confirm.wav", at: S0 + T.hit, volume: 0.45 }, // instant answer
  { file: "click.wav", at: S0 + T.erase[0], volume: 0.5 }, // TTL expired
  { file: "alert.wav", at: S0 + T.fakeCard[0], volume: 0.35 }, // fake answer
  { file: "alert.wav", at: S0 + T.cross, volume: 0.4 }, // no stamp
  { file: "success.wav", at: S0 + T.summary + 10, volume: 0.4 },
  { file: "confirm.wav", at: AT.build + 260, volume: 0.45 },
  { file: "pop.wav", at: AT.end, volume: 0.4 },
];

export const DnsShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.askEnd, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="dns-bgm.wav" // scripts/make-dns-bgm.py (synthesized, free to use)
    sfx={SFX}
  >
    <Sequence durationInFrames={LEN.intro + XFADE}>
      <EpisodeOpener episode={2} title={"打網址，電腦怎麼知道\n要去「哪裡」？"} duration={LEN.intro + XFADE} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage + XFADE}>
      <Scene duration={LEN.stage + XFADE}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.build} durationInFrames={LEN.build + XFADE}>
      <TerminalCallouts
        duration={LEN.build + XFADE}
        cmd={CMD}
        output={OUTPUT}
        callouts={CALLOUTS}
        layout={{
          inset: 40,
          fontSize: 23,
          lineHeight: 1.7,
          pad: 26,
          padY: [24, 30],
          calloutTop: 1040,
          calloutGap: 20,
          calloutPadY: 22,
          tagWidth: 130,
          dimComments: true,
        }}
      />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="網址要去哪裡？"
        titleSize={84}
        subtitle="DNS = 把名字換成門牌號碼的查號台"
        chips={["筆記本", "查號台", "根 → 管理處 → 主人"]}
      />
    </Sequence>
  </StoryShort>
);
