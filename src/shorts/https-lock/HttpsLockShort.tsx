// "鑰匙沒寄出去，兩邊怎麼會有同一把？" — Ask why #01, a story Short about how the two ends
// of an https connection get the same key without ever sending it.
// Channel opener → the viewer (the hero) stands on the way and catches every letter: 100 connections, no key,
// only two half-made keys → Pin it down (each end has a secret, sends a half-made key, and
// finishes the other's with its own secret; the two halves alone do not make the key)
// → back on the road, still no key → a fake site has https too → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see docs/evidence/HttpsLockShort):
// - the half-made key stands for a Diffie-Hellman key share, the finished one for the shared
//   secret. The film says the real thing is maths and leaves the sums out.
// - the shared secret is stretched into several keys, and the site's certificate is checked
//   before anything private is sent. Neither is shown.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { along, clamp, fade, lerp, pop, prog } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { Tag } from "../../story/cards";
import { EndCard } from "../../story/EndCard";
import { LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener, OPENER_HERO, OPENER_SOUND } from "../../story/hero3d/opener";
import { LensGlass, TRANSITIONS } from "../../story/hero3d/transitions";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { At, Cross, Envelope, Key, Padlock } from "./props";

const { lens } = TRANSITIONS;
const T = {
  story: HERO_OPENER_FRAMES, // after the channel opener
  locked: 242,
  found: 352,
  pin: 467, // each end thinks of a secret
  half: 577,
  second: 737,
  same: 877,
  why: 997,
  wrong: 1107,
  force: 1207,
  again: 1327, // back on the road
  fake: 1447,
  end: 1567,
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
  cap(T.found, T.pin, "翻遍了，沒有鑰匙\n只找到兩個「半成品」"),
  cap(T.pin, T.half, "電腦和網站，各自想一個\n「秘密」，誰都不說"),
  cap(T.half, T.second, "用秘密做出「半成品」\n寄給對方"),
  cap(T.second, T.same, "收到對方的半成品\n再加上「自己的秘密」"),
  cap(T.same, T.why, "兩邊做出「同一把」鑰匙\n從頭到尾，沒有人寄過它"),
  cap(T.why, T.wrong, "為什麼剛好會一樣？\n真正的做法是一種「數學」"),
  cap(T.wrong, T.force, "你攔到兩個半成品\n就是少了「秘密」"),
  cap(T.force, T.again, "把它們硬湊在一起\n也「不是」那把鑰匙"),
  cap(T.again, T.fake, "所以攔了 100 次\n鑰匙還是「0 把」"),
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
const COUNT = [T.story + LENS_IN, T.story + LENS_IN + 60]; // 0 → 100 connections
const PILE = Array.from({ length: 34 }, (_, i) => ({
  x: 540 + Math.sin(i * 2.4) * (330 - i * 5),
  y: 1500 - i * 7 + Math.cos(i * 1.7) * 26,
  rotate: Math.sin(i * 5.1) * 28,
}));

// `again`: the same road at the end, with everything already caught.
const Road: React.FC<{ again?: boolean }> = ({ again = false }) => {
  const f = useCurrentFrame() + (again ? T.found + 30 : T.story);
  const n = Math.round(interpolate(f, COUNT, [0, 100], clamp));
  const shown = f >= T.found ? pop(f, T.found) : 0;
  return (
    <AbsoluteFill style={{ opacity: again ? Math.min(fade(f, T.found + 30, T.found + 40), 1 - fade(f, T.found + 20 + T.fake - T.again, T.found + 30 + T.fake - T.again)) : 1 - fade(f, T.pin - 10, T.pin) }}>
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
        beats={again ? [[0, "calm"], [40, "sure"]] : [[0, "wonder"], [T.locked - T.story, "calm"], [T.found - T.story, "alarmed"]]}
        tricks={again ? [] : [[LENS_IN, T.locked - T.story - 10, "search"], [T.locked - T.story + 20, T.found - T.story - 4, "search"]]}
      />
      <At x={540} y={1660}><Tag text={`模擬攔下 ${n} 次連線，找到鑰匙 0 把`} size={44} accent /></At>
      {shown > 0 && [320, 760].map((x, i) => (
        <At key={x} {...lerp({ x: 540, y: 1420 }, { x, y: 1290 }, prog(f, [T.found, T.found + 16]))} scale={shown}><HalfCard from={SIDES[i].name} /></At>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Making the key: the secrets stay home, only the half-made keys cross the road.
// ---------------------------------------------------------------------------
// A key without its teeth: nobody can open anything with it yet.
const HalfKey: React.FC<{ size?: number }> = ({ size = 150 }) => (
  <svg width={size} height={size * 0.5} viewBox="0 0 120 60">
    <circle cx={24} cy={30} r={18} fill="none" stroke={BRAND.navy} strokeWidth={10} />
    <path d="M42 30 H112" stroke={BRAND.navy} strokeWidth={10} strokeLinecap="round" />
    <path d="M92 42 V52 M106 42 V52" stroke={BRAND.navy} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 8" />
  </svg>
);
const HalfCard: React.FC<{ from: string }> = ({ from }) => (
  <div style={{ width: 224, padding: "18px 0 12px", borderRadius: 22, backgroundColor: BRAND.paper, boxShadow: "0 8px 20px rgba(0,0,0,0.35)", textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, lineHeight: 1.3, color: BRAND.navy }}>
    <HalfKey />
    <div>{from}的半成品</div>
  </div>
);
const SecretCard: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 34px", borderRadius: 22, border: `4px dashed ${COLORS.accent}`, backgroundColor: COLORS.bg, fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.accent, whiteSpace: "nowrap" }}>
    <Padlock size={44} />秘密
  </div>
);

const SIDES = [{ name: "電腦", x: 285 }, { name: "網站", x: 795 }];
const NAME_Y = 620;
const SECRET_Y = 780;
const WORK_Y = 1040;
const HERO = { x: 540, y: 1530 };
const TRAY = [285, 795];
const MADE = T.half + 34; // the half-made key is ready
const SWAP = [T.half + 74, T.half + 134];
const MIX = [T.second + 40, T.second + 80]; // the secret goes into the other's half
const MOODS: [number, Mood][] = [[T.pin, "wonder"], [T.half, "calm"], [T.same, "alarmed"], [T.why, "wonder"], [T.wrong, "calm"], [T.force + 46, "worried"]];

const Making: React.FC = () => {
  const f = useCurrentFrame() + T.pin; // film frames
  const force = prog(f, [T.force + 14, T.force + 40]);
  const middle = (SWAP[0] + SWAP[1]) / 2;
  // the secret reaches down to the work below it, and goes back: it never leaves its side
  const reach = Math.sin(fade(f, T.half + 8, MADE + 14) * Math.PI) + Math.sin(fade(f, MIX[0], T.same + 14) * Math.PI);
  return (
    <AbsoluteFill style={{ opacity: Math.min(fade(f, T.pin, T.pin + 10), 1 - fade(f, T.again - 10, T.again)) }}>
      {SIDES.map((s, i) => {
        const p = along([{ x: s.x, y: WORK_Y }, { x: 540, y: i ? 1210 : 1330 }, { x: SIDES[1 - i].x, y: WORK_Y }], prog(f, SWAP));
        return (
          <div key={s.name}>
            <Name x={s.x} y={NAME_Y}>{s.name}</Name>
            {f >= MADE && f < T.same && <At {...p} scale={pop(f, MADE)}><HalfCard from={s.name} /></At>}
            {f >= T.same && <At x={s.x} y={WORK_Y} scale={pop(f, T.same)}><Key size={250} glow={Math.sin(fade(f, T.same, T.same + 60) * Math.PI)} /></At>}
            <At x={s.x} y={SECRET_Y + reach * 90} scale={pop(f, T.pin + 24 + i * 16)}><SecretCard /></At>
          </div>
        );
      })}
      <Hero3D {...HERO} size={160} beats={MOODS.map(([t, m]) => [t - T.pin, m] as const)} />
      {/* the hero keeps a copy of each half as it goes by */}
      {f >= middle && force < 1 && TRAY.map((x, i) => (
        <At key={x} {...lerp(lerp({ x: 540, y: 1270 }, { x, y: HERO.y }, prog(f, [middle, middle + 24])), { x: i ? 580 : 500, y: 1290 }, force)} scale={pop(f, middle)}><HalfCard from={SIDES[i].name} /></At>
      ))}
      {force >= 1 && (
        <At x={540} y={1290} scale={pop(f, T.force + 40)}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}><Tag text="少了秘密，還是打不開" size={46} /><Cross size={84} color={COLORS.accent} /></div>
        </At>
      )}
      <At x={HERO.x} y={HERO.y + 130}><Tag text="守在路上的你" size={34} /></At>
      <Note y={1740}>圖是示意。從半成品，反推不出秘密。</Note>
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
  { ...OPENER_SOUND, length: 60 },
  { file: lens.sound, at: T.story - lens.cut, volume: 0.6, length: 78 },
  ...[2, 16, 30, 44].map((d) => ({ file: "pop.wav", at: COUNT[0] + d, volume: 0.3 })),
  { file: "alert.wav", at: COUNT[1], volume: 0.35 },
  { file: "pop.wav", at: T.found + 6, volume: 0.4 },
  ...[T.pin + 24, T.pin + 40, SWAP[0]].map((at) => ({ file: "pop.wav", at, volume: 0.35 })),
  ...[MADE, MIX[0]].map((at) => ({ file: "click.wav", at, volume: 0.45 })),
  { file: "confirm.wav", at: T.same, volume: 0.5 },
  { file: "alert.wav", at: T.force + 40, volume: 0.4 },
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
    cuts={<Sequence from={T.story - lens.cut} durationInFrames={lens.frames}><LensGlass {...OPENER_HERO} /></Sequence>}
  >
    <Sequence durationInFrames={T.story}><HeroOpener episode={1} title={"鑰匙沒寄出去\n怎麼會有「同一把」？"} /></Sequence>
    <Sequence from={T.story} durationInFrames={T.pin - T.story}><Road /></Sequence>
    <Sequence from={T.pin} durationInFrames={T.again - T.pin}><Making /></Sequence>
    <Sequence from={T.again} durationInFrames={T.fake - T.again}><Road again /></Sequence>
    <Sequence from={T.fake} durationInFrames={T.end - T.fake}><Fake /></Sequence>
    <Sequence from={T.end}>
      <EndCard duration={END_LEN} title="鑰匙，從沒上路" titleSize={80} subtitle="你原本以為鑰匙是怎麼送到的？" chips={[]} hero3d />
    </Sequence>
  </StoryShort>
);
