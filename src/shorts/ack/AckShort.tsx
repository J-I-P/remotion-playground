// "下載到一半網路抖了一下，檔案為什麼沒缺一塊？" — Ask why #05, a story Short about
// TCP acknowledgements (ACK) and retransmission. Same world as #03/#04: the hero
// (the viewer's own computer, never named on screen), a computer as a building, a port as a numbered window, a program as a clerk.
// Ask why (one letter lost on the way — how does the sender know?)
// → Pin it down (the window stamps a receipt; no receipt before the timer
//   runs out = send the same letter again)
// → Build it (a Chinese card of a simplified real run: sent, sent again, receipt)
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
  send1: [150, 215], // letter ① goes to the window
  stamp1: 225, // the window stamps a receipt (Ask why → Pin it down)
  rcpt1: [250, 315], // receipt flies back
  got1: 320,
  second: 365,
  send2: [375, 440], // letter ② goes... and falls on the way
  lost: 412,
  noRcpt: 450, // nobody got it: no receipt
  waitFrom: 535, // sender waits, clock runs
  timeout: 660, // clock rings
  resend: [685, 750], // same letter again
  stamp2: 760,
  rcpt2: [785, 850],
  got2: 855,
  summary: 930,
};

// The answer in one line plays here, before the summary.
const KEY_POINT = holdFor(T.summary);

const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 180 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 270,
  build: 600,
  end: 180,
};
// Build it, one screen per step: [name, length in frames].
const BUILD = [
  ["sent", 200], // first send, nobody received it
  ["again", 190], // about 0.2 s later the same bytes go out again, received
  ["receipt", 210], // the receipt: please send byte 101 next
] as const;
const BUILD_AT = BUILD.reduce<Record<string, number>>((acc, [name], i) => {
  acc[name] = i === 0 ? 0 : acc[BUILD[i - 1][0]] + BUILD[i - 1][1];
  return acc;
}, {});
const ORDER = ["intro", "hook", "stage", "build", "end"] as const;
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
  { from: H0, to: H0 + 75, label: ASK, text: "下載到一半\n網路抖了一下" },
  { from: H0 + 75, to: S0, label: ASK, text: "有一封信掉了\n檔案為什麼沒缺一塊？" },
  st(0, T.send1[0], ASK, "兩台電腦先連好線\n資料會切成一封封小信寄出"),
  st(T.send1[0], T.stamp1, ASK, "第一封信\n送到窗口了"),
  st(T.stamp1, T.second, PIN, "窗口收到就蓋章\n寄回一張「回條」（ACK）"),
  st(T.second, T.noRcpt, PIN, "第二封信\n在路上「掉了」"),
  st(T.noRcpt, T.waitFrom, PIN, "窗口沒收到\n當然也沒有回條"),
  st(T.waitFrom, T.timeout, PIN, "電腦開始「計時」\n等不到回條"),
  st(T.timeout, T.resend[1], PIN, "時間到\n同一封信「再寄一次」"),
  st(T.resend[1], T.summary, PIN, "這次到了，回條也回來了\n所以檔案不會缺一塊"),
  ...BUILD_CAPTIONS(),
];

function BUILD_CAPTIONS(): Caption[] {
  const b = (name: string, len: number, text: string): Caption => ({
    from: AT.build + BUILD_AT[name],
    to: AT.build + BUILD_AT[name] + len,
    label: "// Build it",
    text,
  });
  return [
    b("sent", 200, "真的做一次\n寄出 100 個位元組，第一次掉了"),
    b("again", 190, "等不到回條\n同一批資料再寄一次，收到了"),
    b("receipt", 210, "回條回來了\n資料一個位元組都沒少"),
  ];
}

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
          <Tag text="信掉了，怎麼補？" accent />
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
  [0, "calm"], [T.got1, "happy"], [T.second, "calm"], [T.lost, "alarmed"], [T.noRcpt, "worried"], [T.waitFrom, "wonder"],
  [T.timeout, "alarmed"], [T.resend[0], "calm"], [T.got2, "happy"],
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

  // ① arrives
  const l1 = lerp(from, to, prog(f, T.send1), 50);
  // ② falls half way: stops at 55% and drops
  const p2 = Math.min(prog(f, T.send2), 0.55);
  const fall = fade(f, T.lost, T.lost + 36);
  const l2 = lerp(from, to, p2, 50);
  // the same ② again
  const l3 = lerp(from, to, prog(f, T.resend), 50);
  // receipts
  const rc1 = lerp(to, back, prog(f, T.rcpt1), 40);
  const rc2 = lerp(to, back, prog(f, T.rcpt2), 40);

  const waitP = fade(f, T.waitFrom, T.timeout);
  const clerkFace = f < T.stamp1 ? "(・ω・)" : f < T.second ? "(・ω・)b" : f < T.resend[1] ? "(・ω・)?" : "(・ω・)b";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        <div style={{ opacity: fade(f, 4, 18) }}>
          <Building
            {...SHOP}
            name="shop.example"
            plate={SHOP_IP}
            open={[true]}
            glow={[Math.max(wave(T.stamp1), wave(T.stamp2))]}
          />
          <Clerk x={win.x} y={win.y} face={clerkFace} tag="443" />
        </div>

        {/* background: a connection is ready; data goes as letters */}
        {r(20, T.send1[0]) && (
          <At x={SHOP.x + 10} y={SHOP.y + 290} scale={pop(f, 24)} opacity={1 - fade(f, T.send1[0] - 12, T.send1[0])}>
            <Tag text="連線已建立 → 資料切成小信" />
          </At>
        )}

        {/* ① goes through */}
        {r(T.send1[0] - 8, T.stamp1) && (
          <At x={l1.x} y={l1.y} scale={pop(f, T.send1[0] - 8) * 0.8}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 14, display: "flex", justifyContent: "center" }}>
              <Tag text="第 1 封" size={34} />
            </div>
          </At>
        )}

        {/* the stamp and the receipt that flies back */}
        {r(T.stamp1, T.got1 + 10) && (
          <At x={win.x - 10} y={win.y + 330} scale={pop(f, T.stamp1) * 0.8} opacity={1 - fade(f, T.rcpt1[0] - 5, T.rcpt1[0])}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        {r(T.rcpt1[0] - 6, T.got1 + 20) && (
          <At x={rc1.x} y={rc1.y} scale={pop(f, T.rcpt1[0] - 6)} opacity={1 - fade(f, T.got1, T.got1 + 20)}>
            <Tag text="回條 ACK ✓" accent size={34} />
          </At>
        )}

        {/* ② falls */}
        {r(T.send2[0] - 8, T.lost + 60) && (
          <At
            x={l2.x}
            y={l2.y + fall * 260}
            scale={pop(f, T.send2[0] - 8) * 0.8}
            opacity={1 - fade(f, T.lost + 28, T.lost + 58)}
            rotate={fall * 50}
          >
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 14, display: "flex", justifyContent: "center" }}>
              <Tag text="第 2 封" size={34} />
            </div>
          </At>
        )}
        {r(T.lost, T.waitFrom + 40) && (
          <At x={(from.x + to.x) / 2 + 40} y={(from.y + to.y) / 2 + 30} scale={pop(f, T.lost)} opacity={1 - fade(f, T.waitFrom + 20, T.waitFrom + 40)}>
            <Cross size={110} color={COLORS.accent} />
          </At>
        )}
        {r(T.noRcpt, T.waitFrom + 40) && (
          <At x={SHOP.x} y={SHOP.y + 420} scale={pop(f, T.noRcpt)} opacity={1 - fade(f, T.waitFrom + 20, T.waitFrom + 40)}>
            <Tag text="沒有回條" accent />
          </At>
        )}

        {/* the timer */}
        {r(T.waitFrom, T.resend[0] + 20) && (
          <At x={HERO.x + 20} y={HERO.y + 420} scale={pop(f, T.waitFrom)} opacity={1 - fade(f, T.resend[0], T.resend[0] + 20)}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Timer p={waitP} ring={f >= T.timeout} />
              <Tag text={f >= T.timeout ? "時間到！" : "等回條…"} accent={f >= T.timeout} />
            </div>
          </At>
        )}

        {/* the same letter again */}
        {r(T.resend[0] - 8, T.stamp2) && (
          <At x={l3.x} y={l3.y} scale={pop(f, T.resend[0] - 8) * 0.8}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 14, display: "flex", justifyContent: "center" }}>
              <Tag text="第 2 封（再寄）" accent size={34} />
            </div>
          </At>
        )}
        {r(T.stamp2, T.got2 + 10) && (
          <At x={win.x - 10} y={win.y + 330} scale={pop(f, T.stamp2) * 0.8} opacity={1 - fade(f, T.rcpt2[0] - 5, T.rcpt2[0])}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        {r(T.rcpt2[0] - 6, T.got2 + 20) && (
          <At x={rc2.x} y={rc2.y} scale={pop(f, T.rcpt2[0] - 6)} opacity={1 - fade(f, T.got2, T.got2 + 20)}>
            <Tag text="回條 ACK ✓" accent size={34} />
          </At>
        )}

        <Hero3D {...HERO} size={HERO_SIZE} beats={MOODS} tricks={[[T.waitFrom, T.timeout, "loading"]]} />
      </AbsoluteFill>

      {f >= T.summary && <Summary frame={f - T.summary} />}

      <KeyPoint hold={KEY_POINT} text={"收到，就回「回條」\n沒回條，就「再寄一次」"} act="sit" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "收到信，就回「回條」（ACK）", detail: "回條告訴寄信的人：這部分我收到了" },
  { n: "2", title: "計時器到了還沒回條 → 重寄", detail: "同一封信再寄一次，不是寄新的" },
  { n: "3", title: "所以檔案不會缺一塊", detail: "掉了的信會被補上" },
  { n: "4", title: "這集簡化：一次只寄一封", detail: "實際 TCP 可以一次寄很多封" },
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
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: i === 1 ? 40 : 44, color: COLORS.fg }}>
              <Highlighted text={row.title} />
            </div>
            <div style={{ marginTop: 6, fontFamily: FONTS.body, fontSize: 30, color: COLORS.muted }}>{row.detail}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Build it. Three real runs (Linux 6.18, real kernel TCP on both ends) in
// docs/evidence/AckShort/: the first packet with data is dropped on the way, the
// kernel sends the same bytes 1-100 again after 0.205 s, and the receipt says
// ack 101. Rerun the experiment before changing any number here.
// ---------------------------------------------------------------------------
// The screen is a Chinese card (no commands, no seq/ack, no English log).
const RECORD = [
  { tag: "①", text: "寄出第 1～100 個位元組", result: "沒收到", ok: false },
  { tag: "②", text: "約 0.2 秒後重寄", result: "收到了", ok: true },
  { tag: "③", text: "回條：下一個請寄第 101 個", result: "", ok: true },
] as const;

const ROWS_AT = BUILD.map(([name], i) => BUILD_AT[name] + (i ? 8 : 24));

const RecordCard: React.FC = () => {
  const f = useCurrentFrame();
  const upTo = ROWS_AT.filter((at) => f >= at).length - 1;
  return (
    <Scene duration={LEN.build + XFADE}>
      <div style={{ position: "absolute", top: 440, left: 60, right: 60 }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, color: COLORS.accent, marginBottom: 22 }}>
          簡化後的真實紀錄
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {RECORD.map((r, i) => {
            if (i > upTo) return null;
            const lit = i === upTo;
            return (
              <div
                key={r.tag}
                style={{
                  opacity: fade(f, ROWS_AT[i], ROWS_AT[i] + 12) * (lit ? 1 : 0.6),
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "34px 36px",
                  borderRadius: 24,
                  backgroundColor: COLORS.surface,
                  border: `3px solid ${lit ? COLORS.accent : COLORS.border}`,
                  fontFamily: FONTS.body,
                  fontWeight: 700,
                  color: COLORS.fg,
                }}
              >
                <div style={{ fontSize: 46, color: COLORS.accent }}>{r.tag}</div>
                <div style={{ fontSize: 40, flex: 1 }}>{r.text}</div>
                {r.result ? (
                  <div style={{ fontSize: 36, color: r.ok ? COLORS.accent : COLORS.muted }}>{r.result}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <Hero3D
        x={540}
        y={1330}
        size={200}
        opacity={fade(f, 50, 62)}
        beats={[[0, "worried"], [ROWS_AT[1], "wonder"], [ROWS_AT[1] + 60, "sure"], [ROWS_AT[2] + 12, "happy"]]}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "click.wav", at: H0 + 24, volume: 0.6 }, // send
  { file: "alert.wav", at: H0 + 70, volume: 0.35 }, // lost
  { file: "pop.wav", at: S0 + 24, volume: 0.3 },
  { file: "click.wav", at: S0 + KEY_POINT.on(T.send1[0]), volume: 0.5 }, // ①
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.stamp1), volume: 0.4 }, // stamp
  { file: "confirm.wav", at: S0 + KEY_POINT.on(T.got1), volume: 0.4 }, // receipt back
  { file: "click.wav", at: S0 + KEY_POINT.on(T.send2[0]), volume: 0.5 }, // ②
  { file: "alert.wav", at: S0 + KEY_POINT.on(T.lost), volume: 0.4 }, // lost
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.waitFrom), volume: 0.3 },
  { file: "alert.wav", at: S0 + KEY_POINT.on(T.timeout), volume: 0.4 }, // timer rings
  { file: "click.wav", at: S0 + KEY_POINT.on(T.resend[0]), volume: 0.5 }, // again
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.stamp2), volume: 0.4 },
  { file: "success.wav", at: S0 + KEY_POINT.on(T.got2), volume: 0.45 },
  { file: "success.wav", at: S0 + KEY_POINT.on(T.summary + 10), volume: 0.4 },
  { file: "confirm.wav", at: AT.build + BUILD_AT.receipt + 20, volume: 0.45 },
];

export const AckShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.stamp1, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="ack-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={5} title={"網路抖了一下\n檔案為什麼沒缺一塊？"} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.build} durationInFrames={LEN.build + XFADE}>
      <RecordCard />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="收到就回條，沒回條就重寄"
        titleSize={68}
        subtitle="每封信都要等回條，不是很慢嗎？"
        chips={["ACK", "計時器", "重寄"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
