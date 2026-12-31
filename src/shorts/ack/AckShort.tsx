// "檔案傳到一半掉了一塊，為什麼還是完整的？" — Ask why #05, a story Short about
// TCP acknowledgements (ACK) and retransmission. Same world as #03/#04: the hero
// (the viewer's own computer, never named on screen), a computer as a building, a port as a numbered window, a program as a clerk.
// Opener (the result first: sent again after 0.2 s) → Ask why (nobody tells the sender
// that a letter is gone; one letter lost on the way, no receipt comes back: send it again)
// → Pin it down (the letter arrived but its receipt is lost: the sender sees the same
//   silence, sends again, and the window drops the extra one by its number)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - one letter at a time; real TCP may have many segments in flight and uses
//   cumulative ACKs ("I have everything before byte N").
// - the retransmission timer is drawn as a clock; its length is not a number
//   in the story (RFC 6298 suggests at least 1 s, Linux waits less: the demo
//   saw about 0.2 s).
// - the letter, stamp and receipt are the story; a real ACK is a packet header.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Cross } from "../https-lock/props";
import { Building, type BuildingSpec, Clerk, PortLetter, windowXY } from "../port/props";
import { fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { NUMBER_DROP, OpenerNumber } from "../../story/hero3d/OpenerNumber";
import { type Sfx, StoryShort } from "../../story/StoryShort";

export const FPS = 30;

const Tag: React.FC<{ text: string; accent?: boolean; size?: number }> = ({ text, accent = false, size = 28 }) => (
  <div
    style={{
      padding: "10px 22px",
      borderRadius: 14,
      backgroundColor: accent ? COLORS.accent : BRAND.paper,
      color: accent ? COLORS.onAccent : BRAND.navy,
      fontFamily: FONTS.body,
      fontWeight: 700,
      fontSize: size,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
    }}
  >
    {text}
  </div>
);

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  send1: [16, 78], // letter ① goes to the window
  stamp1: 86, // the window stamps a receipt
  rcpt1: [108, 165], // receipt flies back
  got1: 170,
  second: 190,
  send2: [200, 262], // letter ② falls on the way
  lost: 234,
  noRcpt: 262, // nobody got it: no receipt
  wait2: 295, // sender waits, clock runs
  ring2: 375, // clock rings
  resend2: [392, 450], // same letter again
  stamp2: 456,
  rcpt2: [474, 528],
  got2: 530,
  third: 560, // Ask why → Pin it down
  send3: [570, 630], // letter ③ arrives
  stamp3: 638,
  rcpt3: [665, 730], // ...its receipt does not
  rlost: 700,
  wait3: 775,
  ring3: 855,
  resend3: [890, 950],
  extra: 958, // the window has ③ already
  rcpt4: [1010, 1065],
  got4: 1070,
  summary: 1105,
};

// The answer in one line plays here, before the summary.
const KEY_POINT = holdFor(T.summary);

const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 180 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 270,
  end: 180,
};
const ORDER = ["intro", "hook", "stage", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const ACK_FRAMES = total;

const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S0 = AT.stage;
const st = (from: number, to: number, label: string, text: string): Caption => ({
  from: S0 + KEY_POINT.on(from),
  to: S0 + KEY_POINT.until(to),
  label,
  text,
});
const ASK = "// Ask why";
const PIN = "// Pin it down";
const CAPTIONS: Caption[] = [
  { from: H0, to: H0 + 75, label: ASK, text: "檔案傳到一半\n有一塊在路上「掉了」" },
  { from: H0 + 75, to: S0, label: ASK, text: "可是「沒有人通知」電腦\n它怎麼知道要補？" },
  st(0, T.stamp1, ASK, "檔案切成一封封小信\n一封一封寄給對方"),
  st(T.stamp1, T.second, ASK, "對方收到\n就寄回一張「回條」（ACK）"),
  st(T.second, T.wait2, ASK, "第 2 封在路上「掉了」\n當然也不會有回條"),
  st(T.wait2, T.resend2[1], ASK, "電腦等不到「回條」\n就把同一封「再寄一次」"),
  st(T.resend2[1], T.third, ASK, "這次到了\n回條也回來了"),
  st(T.third, T.rcpt3[0], PIN, "那如果信沒掉呢？\n第 3 封明明「到了」"),
  st(T.rcpt3[0], T.wait3, PIN, "這次掉的是「回條」\n信其實在對方手上"),
  st(T.wait3, T.ring3, PIN, "電腦看到的「一模一樣」\n一樣都是沒有回條"),
  st(T.ring3, T.extra, PIN, "分不出來，就當作信掉了\n「再寄一次」最保險"),
  st(T.extra, T.summary, PIN, "對方看「編號」，這封有了\n多的丟掉，再回一張回條"),
];

// ---------------------------------------------------------------------------
// Hook: the letter falls off halfway
// ---------------------------------------------------------------------------
const HOOK_HERO = { x: 220, y: 1080 };
const HOOK_SHOP: BuildingSpec = { x: 760, y: 1080, width: 440, ports: ["443"] };

const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const win = windowXY(HOOK_SHOP, 0);
  const send = prog(f, [24, 80]);
  const from: XY = { x: HOOK_HERO.x + 60, y: HOOK_HERO.y + 130 };
  const to: XY = { x: win.x - 40, y: win.y + 330 };
  const lostAt = 0.5;
  const t = Math.min(send, lostAt);
  const drop = fade(f, 56, 100);
  const pos = lerp(from, to, t, 60);
  const wonder = f >= 90;
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Building {...HOOK_SHOP} name="shop.example" plate="203.0.113.10" open={[true]} />
      <Clerk x={win.x} y={win.y} face="(・ω・)" tag="443" />
      {f >= 22 && f < 140 && (
        <At x={pos.x} y={pos.y + drop * 260} scale={pop(f, 22) * 0.8} opacity={1 - fade(f, 100, 130)} rotate={drop * 50}>
          <PortLetter to="shop.example" ip="203.0.113.10" port="443" />
        </At>
      )}
      {f >= 70 && (
        <At x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 + 80} scale={pop(f, 70)} opacity={1 - fade(f, 120, 140)}>
          <Cross size={110} color={COLORS.accent} />
        </At>
      )}
      {wonder && (
        <At x={HOOK_SHOP.x} y={HOOK_SHOP.y + 290} scale={pop(f, 90)}>
          <Tag text="沒有人通知它" accent />
        </At>
      )}
      {/* walks off to his place on the stage */}
      <Hero3D
        {...lerp(HOOK_HERO, HERO, prog(f, [152, 178]))}
        size={160 + (HERO_SIZE - 160) * prog(f, [152, 178])}
        beats={[[0, "calm"], [LENS_IN + 70, "alarmed"], [LENS_IN + 105, "wonder"]]}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 240, y: 800 };
const HERO_SIZE = 130;
// What he feels, by story beat.
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.got1, "happy"], [T.second, "calm"], [T.lost, "alarmed"], [T.wait2, "wonder"], [T.ring2, "alarmed"], [T.resend2[0], "calm"],
  [T.got2, "happy"], [T.third, "calm"], [T.wait3, "wonder"], [T.ring3, "alarmed"], [T.resend3[0], "sure"], [T.got4, "happy"],
];
const SHOP: BuildingSpec = { x: 740, y: 800, width: 440, ports: ["443"] };
const SHOP_IP = "203.0.113.10";

// A round clock that fills while the sender waits.
const Timer: React.FC<{ p: number; ring: boolean }> = ({ p, ring }) => {
  const R = 54;
  const C = 2 * Math.PI * R;
  return (
    <svg width={150} height={150} viewBox="-75 -75 150 150" style={{ transform: ring ? `rotate(${Math.sin(p * 90) * 8}deg)` : undefined }}>
      <circle r={R} fill={COLORS.surface} stroke={COLORS.border} strokeWidth={8} />
      <circle
        r={R}
        fill="none"
        stroke={COLORS.accent}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={C * (1 - p)}
        transform="rotate(-90)"
      />
      {ring ? (
        <text textAnchor="middle" y={18} fontSize={52} fill={COLORS.fg} fontFamily={FONTS.body} fontWeight={700}>
          !
        </text>
      ) : (
        <line y2={-34} stroke={COLORS.fg} strokeWidth={7} strokeLinecap="round" transform={`rotate(${360 * p})`} />
      )}
    </svg>
  );
};

// A letter with its number on it.
const Letter: React.FC<{ text: string; accent?: boolean }> = ({ text, accent }) => (
  <>
    <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
    <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 14, display: "flex", justifyContent: "center" }}>
      <Tag text={text} accent={accent} size={36} />
    </div>
  </>
);

// What the window has received so far, by number.
const Shelf: React.FC<{ f: number; have: number[]; bump: number }> = ({ f, have, bump }) => (
  <div style={{ padding: "18px 26px", borderRadius: 20, backgroundColor: COLORS.surface, border: `3px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.muted, whiteSpace: "nowrap" }}>對方收到</div>
    {have.map((at, i) => (
      <div
        key={at}
        style={{
          width: 64,
          height: 64,
          borderRadius: 14,
          boxSizing: "border-box",
          border: `3px ${f >= at ? "solid" : "dashed"} ${f >= at ? COLORS.accent : COLORS.border}`,
          backgroundColor: f >= at ? COLORS.accent : "transparent",
          color: f >= at ? COLORS.onAccent : COLORS.muted,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 38,
          transform: `scale(${f >= at ? pop(f, at) * (i === 2 ? 1 + 0.25 * bump : 1) : 1})`,
        }}
      >
        {i + 1}
      </div>
    ))}
  </div>
);

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const r = (a: number, b: number) => inside(f, a, b);
  const dim = 1 - fade(frame, KEY_POINT.at, KEY_POINT.at + 6); // the key point card takes over
  const win = windowXY(SHOP, 0);
  const wave = (a: number) => Math.sin(fade(f, a - 8, a + 22) * Math.PI);

  const from: XY = { x: HERO.x + 40, y: HERO.y + 150 };
  const to: XY = { x: win.x - 20, y: win.y + 330 };
  const back: XY = { x: HERO.x + 120, y: HERO.y + 330 };
  const mid = lerp(from, to, 0.55, 50);

  const letters = [
    { text: "第 1 封", span: T.send1, end: T.rcpt1[0] - 5 },
    { text: "第 2 封（再寄）", span: T.resend2, end: T.rcpt2[0] - 5, accent: true },
    { text: "第 3 封", span: T.send3, end: T.rcpt3[0] - 5 },
  ];
  // Receipts that make it back.
  const receipts = [
    { span: T.rcpt1, got: T.got1 },
    { span: T.rcpt2, got: T.got2 },
    { span: T.rcpt4, got: T.got4 },
  ];
  // ② falls half way, and so does the receipt of ③
  const l2 = lerp(from, to, Math.min(prog(f, T.send2), 0.55), 50);
  const fall = fade(f, T.lost, T.lost + 36);
  const rc3 = lerp(to, back, Math.min(prog(f, T.rcpt3), 0.5), 40);
  const rfall = fade(f, T.rlost, T.rlost + 36);
  // the second ③ is one too many: it goes off to the side
  const l3 = lerp(from, to, prog(f, T.resend3), 50);
  const off = prog(f, [T.extra + 22, T.extra + 48]);

  const clocks = [
    { from: T.wait2, ring: T.ring2, off: T.resend2[0] },
    { from: T.wait3, ring: T.ring3, off: T.resend3[0] },
  ];
  const ok = r(T.stamp1, T.second) || r(T.stamp2, T.third) || r(T.stamp3, T.extra) || f >= T.extra + 30;
  const clerkFace = ok ? "(・ω・)b" : r(T.lost, T.stamp2) || r(T.extra, T.extra + 30) ? "(・ω・)?" : "(・ω・)";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        <div style={{ opacity: fade(f, 2, 14) }}>
          <Building
            {...SHOP}
            name="shop.example"
            plate={SHOP_IP}
            open={[true]}
            glow={[Math.max(wave(T.stamp1), wave(T.stamp2), wave(T.stamp3), wave(T.extra))]}
          />
          <Clerk x={win.x} y={win.y} face={clerkFace} tag="443" />
          <At x={SHOP.x} y={1510}>
            <Shelf f={f} have={[T.stamp1, T.stamp2, T.stamp3]} bump={wave(T.extra + 10)} />
          </At>
        </div>

        {letters.map((l) => {
          if (!r(l.span[0] - 8, l.end)) return null;
          const p = lerp(from, to, prog(f, l.span), 50);
          return (
            <At key={l.text} x={p.x} y={p.y} scale={pop(f, l.span[0] - 8) * 0.8} opacity={1 - fade(f, l.end - 8, l.end)}>
              <Letter text={l.text} accent={l.accent} />
            </At>
          );
        })}
        {receipts.map((c) => {
          if (!r(c.span[0] - 6, c.got + 14)) return null;
          const p = lerp(to, back, prog(f, c.span), 40);
          return (
            <At key={c.got} x={p.x} y={p.y} scale={pop(f, c.span[0] - 6)} opacity={1 - fade(f, c.got, c.got + 14)}>
              <Tag text="回條 ACK ✓" accent size={36} />
            </At>
          );
        })}

        {/* ② falls */}
        {r(T.send2[0] - 8, T.lost + 60) && (
          <At x={l2.x} y={l2.y + fall * 260} scale={pop(f, T.send2[0] - 8) * 0.8} opacity={1 - fade(f, T.lost + 28, T.lost + 58)} rotate={fall * 50}>
            <Letter text="第 2 封" />
          </At>
        )}
        {r(T.lost, T.wait2) && (
          <At x={mid.x} y={mid.y - 40} scale={pop(f, T.lost)} opacity={1 - fade(f, T.wait2 - 12, T.wait2)}>
            <Cross size={110} color={COLORS.accent} />
          </At>
        )}

        {/* ③ is there, its receipt falls */}
        {r(T.rcpt3[0] - 6, T.rlost + 60) && (
          <At x={rc3.x} y={rc3.y + rfall * 200} scale={pop(f, T.rcpt3[0] - 6)} opacity={1 - fade(f, T.rlost + 24, T.rlost + 50)} rotate={rfall * -40}>
            <Tag text="回條 ACK" accent size={36} />
          </At>
        )}
        {r(T.rlost, T.wait3) && (
          <At x={mid.x - 20} y={mid.y + 60} scale={pop(f, T.rlost)} opacity={1 - fade(f, T.wait3 - 12, T.wait3)}>
            <Cross size={110} color={COLORS.accent} />
          </At>
        )}

        {/* the clock, the same both times */}
        {clocks.map(
          (c) =>
            r(c.from, c.off + 14) && (
              <At key={c.from} x={HERO.x + 20} y={HERO.y + 420} scale={pop(f, c.from)} opacity={1 - fade(f, c.off, c.off + 14)}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <Timer p={fade(f, c.from, c.ring)} ring={f >= c.ring} />
                  <Tag text={f >= c.ring ? "時間到！" : "等回條…"} accent={f >= c.ring} size={36} />
                </div>
              </At>
            ),
        )}
        {r(T.wait3 + 14, T.ring3 + 12) && (
          <At x={HERO.x + 400} y={HERO.y + 420} scale={pop(f, T.wait3 + 14)} opacity={1 - fade(f, T.ring3, T.ring3 + 12)}>
            <Tag text="信掉了？還是回條掉了？" size={38} />
          </At>
        )}

        {/* ③ again: one too many */}
        {r(T.resend3[0] - 8, T.extra + 50) && (
          <At x={l3.x - 260 * off} y={l3.y + 250 * off * off} scale={pop(f, T.resend3[0] - 8) * 0.8} opacity={1 - fade(off, 0.5, 1)} rotate={-60 * off}>
            <Letter text="第 3 封（再寄）" accent />
          </At>
        )}
        {r(T.extra + 14, T.summary) && (
          <At x={SHOP.x} y={1630} scale={pop(f, T.extra + 14)}>
            <Tag text="3 號有了，這封不用" accent size={36} />
          </At>
        )}

        <Hero3D {...HERO} size={HERO_SIZE} beats={MOODS} tricks={clocks.map((c) => [c.from, c.ring, "loading"] as const)} />
      </AbsoluteFill>

      {f >= T.summary && <Summary frame={f - T.summary} />}

      <KeyPoint hold={KEY_POINT} text={"寧可「多寄一次」\n也不能漏掉"} act="sit" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "收到信，就回「回條」（ACK）", detail: "告訴寄信的人：這封收到了" },
  { n: "2", title: "等不到回條，就「再寄一次」", detail: "不用人通知，時間到就重寄" },
  { n: "3", title: "信掉了、回條掉了，「分不出來」", detail: "兩種都是沒回條，所以寧可多寄" },
  { n: "4", title: "多的那封，對方會「丟掉」", detail: "看編號，就知道已經收過" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>
        回條與重寄
      </div>
    </div>
    <HeroSitting x={770} ground={232} at={20} from={frame} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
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
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: i === 2 ? 40 : 44, color: COLORS.fg }}>
              <Highlighted text={row.title} />
            </div>
            <div style={{ marginTop: 6, fontFamily: FONTS.body, fontSize: 30, color: COLORS.muted }}>{row.detail}</div>
          </div>
        </div>
      ))}
    </div>
    <div style={{ marginTop: 34, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(frame, 90, 102) }}>
      0.2 秒是在電腦上模擬掉一封信的結果，網路和系統不同，時間就不同。實際上一次會寄很多封。
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "confirm.wav", at: NUMBER_DROP + 4, volume: 0.35 },
  { file: "click.wav", at: H0 + 24, volume: 0.6 }, // send
  { file: "alert.wav", at: H0 + 70, volume: 0.35 }, // lost
  ...([
    ["click.wav", T.send1[0], 0.5], // ①
    ["pop.wav", T.stamp1, 0.4], // stamp
    ["confirm.wav", T.got1, 0.4], // receipt back
    ["click.wav", T.send2[0], 0.5], // ②
    ["alert.wav", T.lost, 0.4], // lost
    ["pop.wav", T.wait2, 0.3],
    ["alert.wav", T.ring2, 0.35], // timer rings
    ["click.wav", T.resend2[0], 0.5], // again
    ["pop.wav", T.stamp2, 0.4],
    ["confirm.wav", T.got2, 0.4],
    ["click.wav", T.send3[0], 0.5], // ③
    ["pop.wav", T.stamp3, 0.4],
    ["alert.wav", T.rlost, 0.4], // the receipt is lost
    ["pop.wav", T.wait3, 0.3],
    ["alert.wav", T.ring3, 0.35],
    ["click.wav", T.resend3[0], 0.5],
    ["pop.wav", T.extra + 14, 0.4], // one too many
    ["success.wav", T.got4, 0.45],
    ["success.wav", T.summary + 10, 0.4],
  ] as const).map(([file, t, volume]) => ({ file, at: S0 + KEY_POINT.on(t), volume })),
];

export const AckShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.third, end: AT.end }}
    captions={CAPTIONS}
    music="ack-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={5} title={"傳到一半掉了一塊\n檔案最後還是「一塊都沒少」"} />
      <OpenerNumber from={0} to={0.2} digits={1} unit="秒" what="就自動再寄一次" note="模擬結果" />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="寧可多寄，也不漏掉"
        titleSize={80}
        subtitle="每封信都要等回條，不是很慢嗎？"
        chips={["等回條", "再寄一次", "多的丟掉"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
