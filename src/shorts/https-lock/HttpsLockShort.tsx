// "鑰匙沒寄出去，兩邊怎麼會有同一把？" — Ask why #01, a story Short about how the two ends
// of an https connection get the same key without ever sending it.
// Opener (the result first) → Ask why (a postcard anyone can read; so lock it; the hero mails
// the key and it gets copied) → Pin it down (mixing paint: both ends reach the same color,
// the way cannot) → what it does not protect: a fake site has https too → summary → end card.
// The hero plays the viewer's own computer. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see docs/evidence/HttpsLockShort):
// - paint stands for a Diffie-Hellman exchange. Yellow is the public group and base point,
//   the secret colors are the private values, the mixed jars are the key shares.
//   base+mine+theirs is the shared secret; pouring the two mixed jars together has the base
//   twice, just as combining two key shares does not give the shared secret.
// - the browser may use a hybrid with ML-KEM, where the second half works in another way.
//   There too the key itself is never sent.
// - the shared color is stretched into several keys, and the site's certificate is checked
//   before anything secret is sent. Neither is shown.
import { AbsoluteFill, interpolate, interpolateColors, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { along, clamp, fade, inside, kf, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { SummaryList, Tag } from "../../story/cards";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { Scene } from "../parts";
import { At, Bystander, Cross, Envelope, Jar, Key, PAINT, Postcard, Shop } from "./props";

const PIN = 340; // the pin-it-down beats start here, counted from the end of the lens
const PIN_LEN = 960;
// The story holds still here while the key point card plays over it.
const KEY_POINT = holdFor(LENS_IN + PIN + 550);
const SUMMARY_AT = 150; // in the last scene

const LEN = {
  intro: HERO_OPENER_FRAMES,
  stage: LENS_IN + PIN + PIN_LEN + KEY_POINT.len,
  twist: SUMMARY_AT + 230, // the fake site, then the summary
  end: 180,
};
const { at: AT, total } = timeline(["intro", "stage", "twist", "end"] as const, LEN);
export const HTTPS_LOCK_FRAMES = total;
const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const ASK = "// Ask why";
const PIN_LABEL = "// Pin it down";
const S = AT.stage + LENS_IN;
const pin = (beat: number) => AT.stage + KEY_POINT.on(LENS_IN + PIN + beat);
const hk = (from: number, to: number, text: string): Caption => ({ from: S + from, to: S + to, label: ASK, text });
const pn = (from: number, to: number, text: string): Caption => ({ from: pin(from), to: AT.stage + KEY_POINT.until(LENS_IN + PIN + to), label: PIN_LABEL, text });
const CAPTIONS: Caption[] = [
  hk(0, 110, "沒有 https，密碼就像寫在\n「明信片」上，路上都看得到"),
  hk(110, 210, "鎖起來再寄就好？\n對方也要有「同一把鑰匙」"),
  hk(210, PIN, "把鑰匙也寄過去？\n路上的人先「抄了一把」"),
  pn(0, 100, "改用「顏料」想想看\n兩邊先約好一個「黃色」"),
  pn(100, 220, "各自加進一個「秘密顏色」\n秘密「絕對不寄出去」"),
  pn(220, 340, "只交換「混好的」顏料\n路上的人看到也沒關係"),
  pn(340, 450, "收到以後，再加一次\n「自己的」秘密顏色"),
  pn(450, 550, "兩邊調出「同一個顏色」\n這就是那把鑰匙"),
  pn(550, 730, "路上的人把兩份混起來呢？\n黃色多一份，「顏色不對」"),
  pn(730, 850, "https 用「數學」代替顏料\n混起來容易，「拆回去」極難"),
  pn(850, PIN_LEN, "之後的內容都用它鎖起來\n路上只看到「亂碼」"),
  { from: AT.twist, to: AT.twist + SUMMARY_AT, label: PIN_LABEL, text: "但 https 只保護「路上」\n「假網站」也能有" },
];

// ---------------------------------------------------------------------------
// Opener: a key at both ends, none in between.
// ---------------------------------------------------------------------------
const TwoKeys: React.FC = () => {
  const f = useCurrentFrame();
  const none = pop(f, 30);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: fade(f, 14, 24) }}>
        <path d="M300 1276 H780" stroke={COLORS.muted} strokeWidth={6} strokeDasharray="2 20" strokeLinecap="round" />
      </svg>
      {[190, 890].map((x) => <At key={x} x={x} y={1276} scale={pop(f, 14)}><Key size={190} glow={none} /></At>)}
      <At x={540} y={1276} scale={none}><Tag text="路上：0 把" size={46} /></At>
    </>
  );
};

// ---------------------------------------------------------------------------
// The stage: hero at the top, shop at the bottom, three bystanders on the route.
// ---------------------------------------------------------------------------
const HERO = { x: 540, y: 622 };
const HERO_SIZE = 120;
const SHOP = { x: 540, y: 1460 };
const ROUTE: XY[] = [[540, 780], [420, 935], [660, 1095], [420, 1255], [540, 1370]].map(([x, y]) => ({ x, y }));
const at = (pos: number) => along(ROUTE, pos / 4);
const SPOTS = [
  { x: 175, y: 935, label: "咖啡廳 Wi-Fi" },
  { x: 905, y: 1095, label: "網路業者" },
  { x: 175, y: 1255, label: "路由器" },
];
const ROUTE_D = ROUTE.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
// Where each side mixes, and where its secret stands.
const ENDS = [
  { pot: { x: 755, y: 640 }, secret: { x: 940, y: 640 }, color: PAINT.mine, mixed: PAINT.mineMixed, what: "黃＋粉" },
  { pot: { x: 290, y: 1460 }, secret: { x: 115, y: 1460 }, color: PAINT.theirs, mixed: PAINT.theirsMixed, what: "黃＋藍" },
];
const CROSSING = [ENDS[0].pot, ...ROUTE, ENDS[1].pot];

const H = { cardIn: 14, card: [24, 104], env: 122, key: 150, wonder: 160, mail: [222, 286], copy: 262, gone: 326 };
const B = {
  base: 20, secret: 112, pour: [150, 176], mixed: [174, 196],
  cross: [236, 322],
  again: [366, 392], same: [390, 414], toKey: 466, glow: [470, 520],
  spy: 566, spyPour: [600, 630], wrong: 640, count: 676, spyOut: 718,
  math: 738, back: 782, mathOut: 842,
  env: [866, 944],
};
const MOODS: [number, Mood][] = [
  [0, "alarmed"], [H.env, "wonder"], [H.mail[0], "calm"], [H.copy, "alarmed"],
  [PIN, "wonder"], [PIN + B.secret, "calm"], [PIN + B.toKey, "happy"], [PIN + B.spy, "worried"],
  [PIN + B.wrong, "sure"], [PIN + B.math, "calm"], [PIN + B.env[1], "happy"],
];

// A drop of the secret color on its way from its jar into the mix.
const Drop: React.FC<{ from: XY; to: XY; color: string; t: number }> = ({ from, to, color, t }) =>
  t > 0 && t < 1 ? <At {...lerp(from, to, t, 110)}><div style={{ width: 46, height: 46, borderRadius: "50%", backgroundColor: color, border: `4px solid ${COLORS.fg}` }} /></At> : null;

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const L = KEY_POINT.beatAt(frame) - LENS_IN;
  const R = L - PIN;
  const r = (a: number, b: number) => R >= a && R < b;

  const card = at(interpolate(L, H.card, [0, 4], clamp));
  const mail = at(interpolate(L, H.mail, [0, 4], clamp));
  const swap = prog(R, B.cross);
  const env = at(interpolate(R, B.env, [0, 4], clamp));
  // The two jars pass each other in the middle, one on each side of the line.
  const jar = (i: number) => {
    const p = along(CROSSING, i ? 1 - swap : swap);
    return { x: p.x + (i ? 1 : -1) * 62 * Math.sin(Math.PI * swap), y: p.y };
  };

  const passing = [
    ...(inside(L, H.card[0], H.card[1]) ? [card] : []),
    ...(inside(L, H.mail[0], H.mail[1]) ? [mail] : []),
    ...(r(B.cross[0], B.cross[1]) ? [jar(0), jar(1)] : []),
    ...(r(B.env[0], B.env[1]) ? [env] : []),
  ];
  const face = (i: number) => {
    if (i === 1 && inside(L, H.copy, PIN)) return "(｀∀´)Ψ";
    if (i === 1 && r(B.spy, B.wrong)) return "(｀∀´)Ψ";
    if (i === 1 && r(B.wrong, B.mathOut)) return "(；￣Д￣)";
    const near = passing.some((p) => Math.abs(p.y - SPOTS[i].y) < 80);
    if (!near) return "(・_・)";
    return L < PIN ? "(°o°)" : "(・_・;)";
  };
  const look = (i: number) => {
    const near = passing.find((p) => Math.abs(p.y - SPOTS[i].y) < 120);
    return near ? Math.sign(near.x - SPOTS[i].x) * 12 : 0;
  };
  const spyIn = prog(R, [B.spy, B.spy + 16]);
  const spyJoin = prog(R, B.spyPour);
  const spyOut = 1 - fade(R, B.spyOut, B.spyOut + 10);
  const mathOut = 1 - fade(R, B.mathOut, B.mathOut + 10);

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d={`M${HERO.x} ${HERO.y + 60} L${ROUTE_D.slice(1)} L${SHOP.x} ${SHOP.y - 80}`} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={4} strokeDasharray="2 18" strokeLinecap="round" />
      </svg>
      {SPOTS.map((s, i) => <Bystander key={s.label} x={s.x} y={s.y} label={s.label} face={face(i)} faceX={look(i)} />)}
      <Shop x={SHOP.x} y={SHOP.y} name="shop.example" />
      <Hero3D
        {...HERO}
        size={HERO_SIZE}
        beats={MOODS.map(([t, mood]) => [KEY_POINT.on(LENS_IN + t), mood] as const)}
        opacity={KEY_POINT.heroOpacity(frame)}
      />

      {/* the postcard, then the hero's first idea: lock it, and mail the key */}
      {inside(L, H.cardIn, H.card[1] + 10) && <At {...card} scale={pop(L, H.cardIn)} opacity={1 - fade(L, H.card[1], H.card[1] + 10)}><Postcard /></At>}
      {inside(L, H.env, H.gone) && <At x={250} y={640} scale={0.9 * pop(L, H.env)} opacity={1 - fade(L, H.gone - 10, H.gone)}><Envelope /></At>}
      {inside(L, H.key, H.mail[0]) && <At {...ENDS[0].pot} scale={pop(L, H.key)}><Key /></At>}
      {inside(L, H.wonder, H.mail[0]) && <At x={245} y={SHOP.y} scale={pop(L, H.wonder)}><Tag text="沒有鑰匙" size={40} /></At>}
      {inside(L, H.mail[0], H.gone) && <At {...mail} opacity={1 - fade(L, H.gone - 10, H.gone)}><Key /></At>}
      {inside(L, H.copy, H.gone) && (
        <At {...lerp({ x: 660, y: 1095 }, { x: 905, y: 1225 }, prog(L, [H.copy, H.copy + 14]))} scale={pop(L, H.copy)} opacity={1 - fade(L, H.gone - 10, H.gone)}><Key glow={1} /></At>
      )}
      {inside(L, H.copy + 24, H.gone) && <At x={510} y={1095} scale={pop(L, H.copy + 24)} opacity={1 - fade(L, H.gone - 10, H.gone)}><Tag text="鎖了也沒用" accent size={48} /></At>}

      {/* the paint: base, plus a secret that never leaves, then the mixed jars cross */}
      {R >= B.base && R < B.toKey + 8 && ENDS.map((e, i) => {
        const color = R < B.cross[1]
          ? interpolateColors(R, B.mixed, [PAINT.base, e.mixed])
          : interpolateColors(R, B.same, [e.mixed, PAINT.same]);
        const level = 0.45 + 0.17 * fade(R, ...(B.mixed as [number, number])) + 0.17 * fade(R, ...(B.same as [number, number]));
        const label = R < B.mixed[0] ? "公開" : R < B.same[1] ? e.what : "黃＋粉＋藍";
        return (
          <At key={i} {...jar(i)} scale={pop(R, B.base + i * 6)} opacity={1 - fade(R, B.toKey, B.toKey + 8)}>
            <Jar color={color} level={level} label={label} />
          </At>
        );
      })}
      {R >= B.secret && ENDS.map((e, i) => (
        <At key={i} {...e.secret} scale={pop(R, B.secret + i * 6)}><Jar color={e.color} size={96} secret label="秘密" /></At>
      ))}
      {ENDS.map((e, i) => <Drop key={i} from={e.secret} to={e.pot} color={e.color} t={prog(R, B.pour)} />)}
      {ENDS.map((e, i) => <Drop key={i} from={e.secret} to={e.pot} color={e.color} t={prog(R, B.again)} />)}
      {R >= B.toKey && ENDS.map((e, i) => (
        <At key={i} {...e.pot} scale={pop(R, B.toKey)}><Key size={130} color={PAINT.same} glow={Math.sin(fade(R, B.glow[0], B.glow[1]) * Math.PI)} /></At>
      ))}
      {r(B.toKey + 14, 550) && <At x={540} y={1095} scale={pop(R, B.toKey + 14)}><Tag text="一模一樣" accent size={48} /></At>}

      {/* what the way can do with everything it saw */}
      {r(B.spy, B.spyOut + 10) && (
        <div style={{ opacity: spyOut }}>
          {spyJoin < 1 && ENDS.map((e, i) => (
            <At key={i} {...lerp(lerp({ x: 860, y: 1095 }, { x: i ? 640 : 380, y: 1070 }, spyIn), { x: 510, y: 1070 }, spyJoin)} scale={pop(R, B.spy)}><Jar color={e.mixed} level={0.62} size={120} label={e.what} /></At>
          ))}
          {spyJoin >= 1 && <At x={510} y={1070} scale={1 + 0.3 * pop(R, B.spyPour[1])}><Jar color={PAINT.wrong} level={0.95} size={120} label="黃＋黃＋粉＋藍" /></At>}
          {R >= B.wrong && <At x={620} y={1010} scale={pop(R, B.wrong)}><Cross size={90} color={COLORS.accent} /></At>}
          {R >= B.count && <At x={580} y={1262} scale={pop(R, B.count)}><Tag text="模擬攔截 100 次，找到鑰匙 0 次" size={38} /></At>}
        </div>
      )}

      {/* one way is easy, the other is not */}
      {r(B.math, B.mathOut + 10) && (
        <div style={{ opacity: mathOut }}>
          {[{ x: 330, color: PAINT.base }, { x: 470, color: PAINT.mine }, { x: 720, color: PAINT.mineMixed }].map((j, i) => (
            <At key={j.x} x={j.x} y={1080} scale={pop(R, B.math + i * 8)}><Jar color={j.color} size={104} /></At>
          ))}
          <svg width={1080} height={1920} style={{ position: "absolute" }} fill="none" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
            <path d="M560 1060 H635 M615 1040 L637 1060 L615 1080" stroke={COLORS.fg} opacity={fade(R, B.math + 14, B.math + 22)} />
            <path d="M637 1110 H562 M582 1090 L560 1110 L582 1130" stroke={COLORS.accent} opacity={fade(R, B.back, B.back + 8)} />
          </svg>
          {R >= B.back + 8 && <At x={598} y={1110} scale={pop(R, B.back + 8)}><Cross size={80} color={COLORS.accent} /></At>}
          {R >= B.back + 12 && <At x={540} y={1235} scale={pop(R, B.back + 12)}><Tag text="拆不回秘密顏色" accent size={44} /></At>}
        </div>
      )}

      {r(B.env[0] - 8, PIN_LEN + XFADE) && <At {...env} scale={pop(R, B.env[0] - 8) * (1 - fade(R, B.env[1], B.env[1] + 10) * 0.6)} opacity={1 - fade(R, B.env[1], B.env[1] + 10)}><Envelope /></At>}

      <KeyPoint hold={KEY_POINT} text={"鑰匙沒有寄出去\n是兩邊「各自算出來」的"} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// What https does not do. The two addresses are made up for the video; they
// differ in exactly one character, o → 0.
// ---------------------------------------------------------------------------
const FAKE_URL = "https://sh0p.example";
const DIFF_AT = 10;
const BARS = [{ url: FAKE_URL, top: 600 }, { url: "https://shop.example", top: 850 }];
const AddressBar: React.FC<{ url: string; top: number; mark: number }> = ({ url, top, mark }) => {
  const wrong = url === FAKE_URL;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, height: 140, boxSizing: "border-box", borderRadius: 70, backgroundColor: COLORS.surface, border: `4px solid ${wrong && mark > 0 ? COLORS.accent : COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.mono, fontWeight: 500, fontSize: 56, color: COLORS.fg }}>
      {[...url].map((ch, i) => (
        <span key={i} style={i === DIFF_AT && mark > 0 ? { display: "inline-block", color: wrong ? COLORS.onAccent : COLORS.accent, backgroundColor: wrong ? COLORS.accent : undefined, borderRadius: 8, margin: `0 ${8 * mark}px`, transform: `scale(${1 + 0.2 * mark})` } : undefined}>{ch}</span>
      ))}
    </div>
  );
};

const MARK = 50;
const SUMMARY = [
  { title: "路上只有「半成品」", detail: "兩邊只交換混好的顏料" },
  { title: "秘密「從沒寄出去」", detail: "少了它，就調不出鑰匙" },
  { title: "兩邊「各自算出」同一把", detail: "內容鎖起來，路上只看到亂碼" },
  { title: "網站是不是好人，「它不管」", detail: "輸入密碼前，看清楚網域" },
];
const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const mark = pop(f, MARK);
  return (
    <Scene duration={LEN.twist + XFADE}>
      {f < SUMMARY_AT + 12 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, SUMMARY_AT, SUMMARY_AT + 12) }}>
          {BARS.map((b) => <AddressBar key={b.url} {...b} mark={mark} />)}
          {f >= MARK + 16 && <At x={540} y={1090} scale={pop(f, MARK + 16)}><Tag text="上面是假的：o 換成了 0" accent size={48} /></At>}
          <Hero3D x={540} y={1490} size={200} beats={[[0, "wonder"], [MARK, "alarmed"], [MARK + 60, "sure"]]} tricks={[[4, MARK, "search"]]} />
        </AbsoluteFill>
      )}
      {f >= SUMMARY_AT && (
        <>
          <SummaryList frame={f - SUMMARY_AT} title="鑰匙是怎麼來的？" rows={SUMMARY} until={LEN.twist - BLOCKS_CUT - SUMMARY_AT} />
          <div style={{ position: "absolute", top: 1345, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, SUMMARY_AT + 86, SUMMARY_AT + 98) }}>
            顏料是比喻，網址是示意。100 次是在同一台電腦上模擬的 TLS 1.3 連線。
          </div>
        </>
      )}
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.stage, point: AT.stage + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "pop.wav", at: 32, volume: 0.35 },
  { file: "pop.wav", at: S + H.cardIn, volume: 0.4 },
  { file: "click.wav", at: S + H.env, volume: 0.6 },
  { file: "pop.wav", at: S + H.key, volume: 0.35 },
  { file: "alert.wav", at: S + H.copy, volume: 0.4 },
  { file: "pop.wav", at: pin(B.base), volume: 0.35 },
  { file: "pop.wav", at: pin(B.secret), volume: 0.35 },
  { file: "click.wav", at: pin(B.pour[1]), volume: 0.6 },
  { file: "pop.wav", at: pin(B.cross[0]), volume: 0.35 },
  { file: "click.wav", at: pin(B.again[1]), volume: 0.6 },
  { file: "confirm.wav", at: pin(B.toKey), volume: 0.45 },
  { file: "pop.wav", at: pin(B.spy), volume: 0.35 },
  { file: "alert.wav", at: pin(B.wrong), volume: 0.4 },
  { file: "pop.wav", at: pin(B.count), volume: 0.35 },
  { file: "pop.wav", at: pin(B.math), volume: 0.35 },
  { file: "alert.wav", at: pin(B.back + 8), volume: 0.35 },
  { file: "click.wav", at: pin(B.env[0] - 8), volume: 0.6 },
  { file: "alert.wav", at: AT.twist + MARK, volume: 0.35 },
  { file: "success.wav", at: AT.twist + SUMMARY_AT + 10, volume: 0.4 },
];

export const HttpsLockShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.stage, pin: pin(0), end: AT.end }}
    captions={CAPTIONS}
    music="https-lock-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.stage} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={1} title={"鑰匙從來沒有寄出去\n兩邊卻有「一模一樣」的"} />
      <TwoKeys />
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
        title="鑰匙，從沒上路"
        titleSize={80}
        subtitle="你原本以為鑰匙是怎麼送到的？"
        chips={["秘密不寄出", "各自算出", "看清楚網域"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
