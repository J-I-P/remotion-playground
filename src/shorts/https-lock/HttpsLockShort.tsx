// "鑰匙沒寄出去，兩邊怎麼會有同一把？" — Ask why #01, a story Short about how the two ends
// of an https connection get the same key without ever sending it.
// The viewer (the hero) stands on the way and catches every letter: 100 connections, no key,
// only two numbers → Pin it down (both ends hop around a ring of numbers and land on the same
// one; the two caught numbers do not get you there; the real ring is too big to try out)
// → a fake site has https too → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see docs/evidence/HttpsLockShort):
// - the hops are a real Diffie-Hellman exchange with tiny numbers: 3^n modulo 19, secrets 3
//   and 5, public 8 and 15, shared 12. Browsers mostly hop on an elliptic curve (X25519), and
//   may add ML-KEM, which works in another way. The key itself is never sent there either.
// - the shared number is stretched into several keys, and the site's certificate is checked
//   before anything secret is sent. Neither is shown.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { along, clamp, fade, inside, lerp, pop, prog, type XY } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { Tag } from "../../story/cards";
import { EndCard } from "../../story/EndCard";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Mood } from "../../story/hero3d/model";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { At, Cross, Envelope, Key, Padlock } from "./props";

const T = {
  story: 100, // the title goes, the story starts on the same picture
  locked: 215,
  found: 325,
  pin: 440, // the two rings
  rule: 570,
  first: 700,
  swap: 830,
  second: 950,
  same: 1110,
  why: 1230,
  wrong: 1330,
  big: 1450,
  fake: 1590,
  end: 1710,
};
const END_LEN = 140;
export const HTTPS_LOCK_FRAMES = T.end + END_LEN;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const cap = (from: number, to: number, text: string): Caption => ({ from, to, label: from < T.pin ? "// Ask why" : "// Pin it down", text });
const CAPTIONS: Caption[] = [
  cap(T.story, T.locked, "你守在路上，把兩邊寄的信\n「全部攔下來」"),
  cap(T.locked, T.found, "內容都上了鎖\n那鑰匙應該「也在信裡」吧？"),
  cap(T.found, T.pin, "翻遍了，沒有鑰匙\n只找到「兩個數字」"),
  cap(T.pin, T.rule, "這兩個數字，是兩邊\n在一個圈上「跳」出來的"),
  cap(T.rule, T.first, "從 1 開始，每跳一次「乘 3」\n超過 19 就繞回來"),
  cap(T.first, T.swap, "電腦偷偷跳「3 次」\n網站偷偷跳「5 次」"),
  cap(T.swap, T.second, "只告訴對方「停在哪裡」\n跳了幾次，絕對不說"),
  cap(T.second, T.same, "再改乘「對方的數字」\n一樣跳自己的次數"),
  cap(T.same, T.why, "兩邊都停在「12」\n這就是鑰匙，沒有人寄過它"),
  cap(T.why, T.wrong, "為什麼一定會一樣？\n因為「3 × 5」就是「5 × 3」"),
  cap(T.wrong, T.big, "你只有 8 和 15\n乘起來是 6，「不是」那把鑰匙"),
  cap(T.big, T.fake, "這裡只有 19 格，硬試就會中\n真的圈，大到「試不完」"),
  cap(T.fake, T.end, "不過「假網站」也有 https\n輸入密碼前，看清楚網域"),
];

const Note: React.FC<{ y: number; opacity?: number; children: React.ReactNode }> = ({ y, opacity = 1, children }) => (
  <div style={{ position: "absolute", top: y, left: 90, right: 90, textAlign: "center", fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity }}>{children}</div>
);
const Name: React.FC<{ x: number; y: number; children: string }> = ({ x, y, children }) => (
  <At x={x} y={y}><div style={{ padding: "16px 34px", borderRadius: 20, backgroundColor: COLORS.surface, border: `4px solid ${BRAND.slateLight}`, fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, color: COLORS.fg, whiteSpace: "nowrap" }}>{children}</div></At>
);

// ---------------------------------------------------------------------------
// On the way: every letter between the two ends ends up on the hero's pile.
// ---------------------------------------------------------------------------
const ROAD = 800;
const COUNT = [4, 58]; // 0 → 100 connections
const PILE = Array.from({ length: 34 }, (_, i) => ({
  x: 540 + Math.sin(i * 2.4) * (330 - i * 5),
  y: 1500 - i * 7 + Math.cos(i * 1.7) * 26,
  rotate: Math.sin(i * 5.1) * 28,
}));

const Road: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, COUNT, [0, 100], clamp));
  const shown = f >= T.found ? pop(f, T.found) : 0;
  return (
    <AbsoluteFill style={{ opacity: 1 - fade(f, T.pin - 10, T.pin) }}>
      {f < T.story && (
        <div style={{ position: "absolute", top: 270, left: 0, right: 0, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 92, lineHeight: 1.35, color: COLORS.fg, opacity: 1 - fade(f, T.story - 10, T.story) }}>
          鑰匙從來沒有寄出去
          <br />
          兩邊卻有<span style={{ color: COLORS.accent }}>同一把</span>
        </div>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d={`M270 ${ROAD} H810`} stroke={COLORS.muted} strokeWidth={6} strokeDasharray="2 20" strokeLinecap="round" />
      </svg>
      <Name x={170} y={ROAD}>電腦</Name>
      <Name x={910} y={ROAD}>網站</Name>

      {PILE.slice(0, Math.ceil((n / 100) * PILE.length)).map((p, i) => (
        <At key={i} x={p.x} y={p.y} scale={0.62} rotate={p.rotate}><Envelope /></At>
      ))}
      {/* letters still coming, from both sides, caught in the middle */}
      {f < T.locked && [0, 1].map((side) => {
        const t = ((f + side * 13) % 26) / 26;
        const from = { x: side ? 770 : 310, y: ROAD };
        const p = t < 0.55 ? lerp(from, { x: 540, y: ROAD }, t / 0.55) : lerp({ x: 540, y: ROAD }, { x: side ? 720 : 360, y: 1330 }, (t - 0.55) / 0.45);
        return <At key={side} {...p} scale={0.42} rotate={t * (side ? 40 : -40)}><Envelope /></At>;
      })}
      <Hero3D
        x={540} y={1090} size={210} energy={0.7}
        beats={[[0, "wonder"], [T.locked, "calm"], [T.found, "alarmed"]]}
        tricks={[[4, 92, "search"], [T.locked + 20, T.found - 4, "search"]]}
      />
      <At x={540} y={1660}><Tag text={`模擬攔下 ${n} 次連線，找到鑰匙 0 把`} size={44} accent /></At>
      {shown > 0 && [8, 15].map((v, i) => (
        <At key={v} {...lerp({ x: 540, y: 1420 }, { x: i ? 760 : 320, y: 1290 }, prog(f, [T.found, T.found + 16]))} scale={shown}><Chip value={v} size={150} color={COLORS.accent} /></At>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The rings: 19 places, one hop multiplies, past 19 it goes round.
// ---------------------------------------------------------------------------
const P = 19;
const G = 3;
const R = 205;
const RING_Y = 960;
const hops = (by: number, n: number) => Array.from({ length: n }).reduce<number[]>((list) => [...list, (list[list.length - 1] * by) % P], [1]);
const spot = (v: number, x: number): XY => ({ x: x + R * Math.sin((v / P) * 2 * Math.PI), y: RING_Y - R * Math.cos((v / P) * 2 * Math.PI) });

type Run = { by: number; at: number; step: number; n: number };
const SIDES: { name: string; x: number; secret: number; sends: number; runs: Run[] }[] = [
  { name: "電腦", x: 285, secret: 3, sends: 8, runs: [{ by: G, at: T.rule + 24, step: 32, n: 3 }, { by: 15, at: T.second + 34, step: 34, n: 3 }] },
  { name: "網站", x: 795, secret: 5, sends: 15, runs: [{ by: G, at: T.first + 14, step: 20, n: 5 }, { by: 8, at: T.second + 34, step: 20, n: 5 }] },
];

const Chip: React.FC<{ value: number; size?: number; color?: string }> = ({ value, size = 96, color = BRAND.paper }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, backgroundColor: color, color: BRAND.navy, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: size * 0.52, boxShadow: "0 8px 20px rgba(0,0,0,0.35)" }}>{value}</div>
);

const Ring: React.FC<{ side: (typeof SIDES)[number] }> = ({ side }) => {
  const f = useCurrentFrame();
  const { x } = side;
  const run = f >= T.second ? side.runs[1] : side.runs[0];
  const path = hops(run.by, run.n);
  const done = Math.max(0, Math.min(run.n, (f - run.at) / run.step)); // hops made so far
  const i = Math.min(run.n - 1, Math.floor(done));
  const t = Math.min(1, (done - i) / 0.6); // hop, then rest on the spot
  const token = lerp(spot(path[i], x), spot(path[i + 1], x), t, 40);
  const here = t < 1 ? path[i] : path[i + 1];
  const met = f >= T.same;
  const raw = path[i] * run.by;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={x} cy={RING_Y} r={R} fill="none" stroke={COLORS.border} strokeWidth={4} />
        {path.slice(0, Math.floor(done) + 1).map((v, k) => {
          const a = spot(v, x);
          const b = k < Math.floor(done) ? spot(path[k + 1], x) : token;
          return k < run.n && <path key={k} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={COLORS.accent} strokeWidth={5} opacity={0.5} />;
        })}
      </svg>
      {Array.from({ length: P }, (_, v) => {
        const on = v === here && (done > 0 || v === 1);
        return (
          <At key={v} {...spot(v, x)}>
            <div style={{ width: 54, height: 54, borderRadius: 27, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: on ? (met ? COLORS.accent : BRAND.paper) : COLORS.bg, color: on ? BRAND.navy : BRAND.slateLight, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, transform: `scale(${on ? 1.3 : 1})` }}>{v}</div>
          </At>
        );
      })}
      {t < 1 && done > 0 && <At {...token}><div style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.accent, border: `4px solid ${COLORS.fg}` }} /></At>}
      {/* the sum of this hop, in the middle of the ring */}
      {done > 0 && !met && (
        <At x={x} y={RING_Y}>
          <div style={{ padding: "8px 16px", borderRadius: 14, backgroundColor: COLORS.bg, textAlign: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 34, lineHeight: 1.35, color: COLORS.fg, whiteSpace: "nowrap" }}>
            {path[i]}×{run.by}={raw}
            {raw >= P && <div style={{ color: COLORS.accent }}>繞回 {raw % P}</div>}
          </div>
        </At>
      )}
      {met && <At x={x} y={RING_Y} scale={pop(f, T.same)}><Key size={170} glow={Math.sin(fade(f, T.same, T.same + 50) * Math.PI)} /></At>}
      <Name x={x} y={RING_Y - R - 105}>{side.name}</Name>
      {f >= side.runs[0].at && (
        <At x={x} y={RING_Y + R + 95} scale={pop(f, side.runs[0].at)}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, color: COLORS.fg, whiteSpace: "nowrap" }}>
            <Padlock size={36} />跳 {side.secret} 次
          </div>
        </At>
      )}
    </>
  );
};

const HERO = { x: 540, y: 1530 };
const SWAP = [T.swap + 24, T.swap + 74];
const MOODS: [number, Mood][] = [[T.pin, "wonder"], [T.swap, "calm"], [T.same, "alarmed"], [T.why, "calm"], [T.wrong + 40, "worried"]];
const Rings: React.FC = () => {
  const f = useCurrentFrame() + T.pin; // film frames
  const tray = (i: number) => ({ x: i ? 780 : 300, y: HERO.y });
  const product = prog(f, [T.wrong + 14, T.wrong + 36]);
  return (
    <AbsoluteFill style={{ opacity: Math.min(fade(f, T.pin, T.pin + 10), 1 - fade(f, T.big - 10, T.big)) }}>
      <Sequence from={-T.pin} layout="none">
        {SIDES.map((s) => <Ring key={s.name} side={s} />)}
      </Sequence>
      {/* each side sends the place it stopped at, right past the hero, who has both already */}
      {inside(f, SWAP[0], SWAP[1] + 10) && SIDES.map((s, i) => (
        <At key={s.name} {...along([{ x: s.x, y: RING_Y + R }, { x: 540, y: i ? 1290 : 1370 }, { x: SIDES[1 - i].x, y: RING_Y + R }], prog(f, SWAP))} scale={pop(f, SWAP[0])} opacity={1 - fade(f, SWAP[1], SWAP[1] + 10)}><Chip value={s.sends} /></At>
      ))}
      {SIDES.map((s, i) => product < 1 && (
        <At key={s.name} {...lerp(tray(i), { x: 540, y: 1330 }, product)} scale={pop(f, T.pin)}><Chip value={s.sends} size={120} /></At>
      ))}
      {f >= T.why && f < T.wrong && <At x={540} y={1350} scale={pop(f, T.why + 10)}><Tag text="3 × 5 = 5 × 3" accent size={56} /></At>}
      {product >= 1 && (
        <At x={540} y={1350} scale={pop(f, T.wrong + 36)}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}><Tag text="8 × 15 = 120，繞回 6" size={48} /><Cross size={84} color={COLORS.accent} /></div>
        </At>
      )}
      <At x={HERO.x} y={HERO.y + 125}><Tag text="守在路上的你" size={34} /></At>
      <Hero3D {...HERO} size={150} beats={MOODS.map(([t, m]) => [t - T.pin, m] as const)} />
      <Note y={1740}>數字縮小了，方便看懂。真的大得多。</Note>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The real ring: the 19 places turn into more than anyone can try.
// ---------------------------------------------------------------------------
const Big: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [16, 70], [19, 1200], { ...clamp, easing: (t) => t * t * t }));
  const layers = Math.ceil(n / 150);
  return (
    <AbsoluteFill style={{ opacity: Math.min(fade(f, 0, 10), 1 - fade(f, T.fake - T.big - 10, T.fake - T.big)) }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: n }, (_, i) => {
          const layer = i % layers;
          const r = 380 - layer * 24;
          const a = (i / n) * 2 * Math.PI;
          return <circle key={i} cx={540 + r * Math.sin(a)} cy={930 - r * Math.cos(a)} r={n < 60 ? 16 : 6} fill={i === 12 ? COLORS.accent : BRAND.slateLight} />;
        })}
      </svg>
      <At x={540} y={930}>
        <div style={{ textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, color: COLORS.fg, whiteSpace: "nowrap" }}>
          <div style={{ fontSize: 40 }}>{f < 70 ? "這裡" : "真的圈"}</div>
          <div style={{ marginTop: 6, fontSize: 80, lineHeight: 1.2, color: COLORS.accent }}>{f < 70 ? "19 格" : <>76 位數<div style={{ fontSize: 48 }}>那麼多格</div></>}</div>
        </div>
      </At>
      <Hero3D x={540} y={1530} size={170} beats={[[0, "wonder"], [70, "alarmed"]]} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// What https does not do. The addresses are made up; they differ in one character, o → 0.
// ---------------------------------------------------------------------------
const FAKE_URL = "https://sh0p.example";
const DIFF_AT = 10;
const MARK = 36;
const Fake: React.FC = () => {
  const f = useCurrentFrame();
  const mark = pop(f, MARK);
  return (
    <AbsoluteFill style={{ opacity: Math.min(fade(f, 0, 10), 1 - fade(f, T.end - T.fake - 8, T.end - T.fake)) }}>
      {[{ url: FAKE_URL, top: 600 }, { url: "https://shop.example", top: 830 }].map(({ url, top }) => {
        const wrong = url === FAKE_URL && mark > 0;
        return (
          <div key={url} style={{ position: "absolute", left: 90, right: 90, top, height: 140, boxSizing: "border-box", borderRadius: 70, backgroundColor: COLORS.surface, border: `4px solid ${wrong ? COLORS.accent : COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.mono, fontWeight: 500, fontSize: 56, color: COLORS.fg }}>
            {[...url].map((ch, i) => (
              <span key={i} style={i === DIFF_AT && mark > 0 ? { display: "inline-block", color: wrong ? COLORS.onAccent : COLORS.accent, backgroundColor: wrong ? COLORS.accent : undefined, borderRadius: 8, margin: `0 ${8 * mark}px`, transform: `scale(${1 + 0.2 * mark})` } : undefined}>{ch}</span>
            ))}
          </div>
        );
      })}
      {f >= MARK + 12 && <At x={540} y={1060} scale={pop(f, MARK + 12)}><Tag text="上面是假的：o 換成了 0" accent size={48} /></At>}
      <Hero3D x={540} y={1400} size={190} beats={[[0, "wonder"], [MARK, "alarmed"], [MARK + 50, "sure"]]} />
      <Note y={1620} opacity={fade(f, 10, 20)}>網址是示意。<br />100 次是在同一台電腦上模擬的 TLS 1.3 連線。</Note>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...[6, 20, 34, 48].map((at) => ({ file: "pop.wav", at, volume: 0.3 })),
  { file: "alert.wav", at: COUNT[1], volume: 0.35 },
  { file: "pop.wav", at: T.found + 6, volume: 0.4 },
  ...SIDES.flatMap((s) => s.runs.flatMap((run) => Array.from({ length: run.n }, (_, i) => ({ file: "click.wav", at: Math.round(run.at + (i + 0.6) * run.step), volume: 0.4 })))),
  { file: "pop.wav", at: SWAP[0], volume: 0.35 },
  { file: "confirm.wav", at: T.same, volume: 0.5 },
  { file: "pop.wav", at: T.why + 10, volume: 0.35 },
  { file: "alert.wav", at: T.wrong + 36, volume: 0.4 },
  { file: "alert.wav", at: T.fake + MARK, volume: 0.35 },
  { file: "end.wav", at: T.end + 6, volume: 0.6, length: 120 },
];

export const HttpsLockShort: React.FC = () => (
  <StoryShort
    marks={{ hook: T.story, pin: T.pin, end: T.end }}
    captions={CAPTIONS}
    music="https-lock-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
  >
    <Sequence durationInFrames={T.pin}><Road /></Sequence>
    <Sequence from={T.pin} durationInFrames={T.big - T.pin}><Rings /></Sequence>
    <Sequence from={T.big} durationInFrames={T.fake - T.big}><Big /></Sequence>
    <Sequence from={T.fake} durationInFrames={T.end - T.fake}><Fake /></Sequence>
    <Sequence from={T.end}>
      <EndCard duration={END_LEN} title="鑰匙，從沒上路" titleSize={80} subtitle="你原本以為鑰匙是怎麼送到的？" chips={[]} hero3d />
    </Sequence>
  </StoryShort>
);
