// "網址後面的 :3000 是什麼？" — Ask why #03, a story Short about ports.
// Same world as #01/#02: the hero (the viewer, never named on screen), the router, shop.example and its
// house number (IP). A computer is a building, a port is one of its numbered
// windows, a program listening on a port is a clerk sitting at that window.
// Ask why (the letter reaches the building, but which window?) → Pin it down
// (port after the colon; 443/80 filled in for you; an empty window refuses
// the letter; your own computer = localhost; a taken window; a friend's
// localhost is their own computer) → Build it (curl + npm run dev) → end card.
// All timing is in frames at 30fps.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Cross } from "../https-lock/props";
import { Card } from "../dns/props";
import { along, clamp, fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At, Bystander } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";
import { Building, type BuildingSpec, Clerk, doorXY, PortLetter, windowXY } from "./props";

export const FPS = 30;

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  letterIn: 20,
  toRouter: [45, 95],
  toDoor: [100, 150],
  stuck: 155, // which window?
  winGlow: [180, 200, 220],
  askEnd: 290, // Ask why → Pin it down
  portWrite: 310, // ":443" written after the house number
  toWin: [350, 410],
  got: 415,
  reply: [440, 510],
  urlIn: 570,
  ghost443: 615,
  swapHttp: 700,
  ghost80: 730,
  urlOut: [800, 815],
  badIn: 830, // a letter for :8080
  badSend: [850, 910],
  bounce: 918,
  badOut: [975, 995],
  setSwap: [1030, 1066], // the shop fades, the hero's own computer appears
  npm: 1095,
  clerkA: [1150, 1205],
  lhIn: 1310,
  lhSend: [1450, 1530],
  lhGot: 1535,
  lhReply: [1550, 1600],
  clerkBIn: 1640,
  clerkBWalk: [1670, 1720],
  bump: 1722,
  clerkBMove: [1785, 1835],
  nbIn: 1900,
  share: [1950, 2010],
  nbSend: [2070, 2140],
  nbBounce: 2148,
  summary: 2300,
};

// The story holds still here while the key point card plays over it: the
// shop has just faded out, the hero's own computer comes next.
const KEY_POINT = holdFor(T.setSwap[0] + 20);

const LEN = {
  intro: HERO_OPENER_FRAMES, // channel opener
  hook: 210 + LENS_IN, // npm run dev → localhost:3000, what's :3000?
  stage: 2600 + KEY_POINT.len, // the story (ask + pin it down + summary)
  build: 470, // curl + npm run dev
  end: 180,
};
const ORDER = ["intro", "hook", "stage", "build", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const PORT_FRAMES = total;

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
  { from: H0, to: H0 + 105, label: ASK, text: "跑專案時常看到這一行\nlocalhost:3000" },
  { from: H0 + 105, to: S0, label: ASK, text: "冒號後面的「3000」\n到底是什麼？" },
  st(0, T.stuck, ASK, "你寫信給 shop.example\n信上有「門牌號碼」（IP）"),
  st(T.stuck, T.askEnd, ASK, "可是門牌只帶你到「這棟樓」\n樓裡有好幾個「窗口」"),
  st(T.askEnd, 440, PIN, "每個窗口有編號，叫「port」\n寫在門牌後面，用「冒號」隔開"),
  st(440, 560, PIN, "443 號窗口坐著「網頁程式」\n收到信，就回網頁給你"),
  st(560, T.swapHttp, PIN, "那平常網址怎麼沒寫？\nhttps 預設走「443」"),
  st(T.swapHttp, 830, PIN, "http 預設走「80」\n瀏覽器自動幫你填好"),
  st(830, T.bounce, PIN, "如果寄到「8080」呢？"),
  st(T.bounce, 1050, PIN, "這個窗口沒有程式「監聽」\n信被退回，連線失敗"),
  st(1050, 1205, PIN, "回到你「自己的電腦」\n啟動一個開發專案……"),
  st(1205, T.lhIn, PIN, "這個專案設定坐「3000 號窗口」\n程式就在那裡等信"),
  st(T.lhIn, 1440, PIN, "「localhost」指自己這台電腦\n常見門牌是 127.0.0.1"),
  st(1440, 1630, PIN, "信不出門、不經過路由器\n直接送到「自己的窗口」"),
  st(1630, T.bump, PIN, "再開一個專案\n也設定要坐 3000？"),
  st(T.bump, 1890, PIN, "這個工具發現 3000 被占用\n改試 3001 號窗口"),
  st(1890, 2060, PIN, "你把「localhost:3000」\n傳給隔壁鄰居"),
  st(2060, T.summary, PIN, "鄰居的 localhost\n是「鄰居自己的電腦」\n那裡沒人顧 → 連不到"),
  { from: AT.build, to: AT.build + 150, label: "// Build it", text: "打開終端機試試看\n（先確認 3000 沒被占用）" },
  { from: AT.build + 150, to: AT.end, label: "// Build it", text: "Windows PowerShell\n請打「curl.exe」" },
];

// ---------------------------------------------------------------------------
// Hook: npm run dev → localhost:3000
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const cmd = "$ npm run dev";
  const typed = Math.floor(interpolate(f, [8, 30], [0, cmd.length], clamp));
  const out = fade(f, 45, 55);
  const pulse = Math.sin(fade(f, 105, 135) * Math.PI);
  const wonder = f >= 105;
  return (
    <Scene duration={LEN.hook + XFADE}>
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 720,
          borderRadius: 24,
          backgroundColor: "#0A1522",
          border: `2px solid ${COLORS.border}`,
          overflow: "hidden",
        }}
      >
        <div style={{ height: 50, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", backgroundColor: COLORS.surface }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.22)" }} />
          ))}
        </div>
        <div style={{ padding: "30px 36px 36px", fontFamily: FONTS.mono, fontSize: 40, lineHeight: 1.7, color: COLORS.fg, whiteSpace: "pre" }}>
          <div style={{ fontWeight: 700 }}>{cmd.slice(0, typed)}</div>
          <div style={{ opacity: out, color: COLORS.muted }}>
            {"➜ Local: http://localhost"}
            <span
              style={{
                display: "inline-block",
                color: COLORS.accent,
                fontWeight: 700,
                transform: `scale(${1 + 0.25 * pulse})`,
                textShadow: pulse ? `0 0 ${24 * pulse}px ${COLORS.accent}` : "none",
              }}
            >
              :3000
            </span>
          </div>
        </div>
      </div>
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
          <Card text=":3000 是什麼？" size={34} />
        </div>
      )}
      {/* walks off to his place on the stage */}
      <Hero3D
        {...lerp({ x: 540, y: 1470 }, HERO, prog(f, [182, 208]), 60)}
        size={200 + (HERO_SIZE - 200) * prog(f, [182, 208])}
        beats={[[0, "calm"], [LENS_IN + 105, "wonder"]]}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 180, y: 760 };
const HERO_SIZE = 130;
// What he feels, by story beat.
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.stuck, "wonder"], [T.portWrite, "plain"], [T.reply[1], "happy"], [T.badIn, "calm"], [T.bounce, "worried"],
  [KEY_POINT.at, "calm"], [T.lhReply[1], "happy"], [T.clerkBIn, "calm"], [T.bump, "wonder"], [T.clerkBMove[1], "calm"],
  [T.share[0], "happy"], [T.nbBounce, "worried"],
];
const ROUTER = { x: 180, y: 1080 };
const SHOP: BuildingSpec = { x: 600, y: 1480, width: 720, ports: ["80", "443", "8080"] };
const HOME: BuildingSpec = { x: 580, y: 1480, width: 520, ports: ["3000", "3001"] };
const NB = { x: 880, y: 700 };
const NB_HOME: BuildingSpec = { x: 860, y: 1060, width: 300, ports: ["3000"] };
const URL = { x: 540, y: 490 };
const SHOP_IP = "203.0.113.10";

const hand = (p: XY, dx = 0): XY => ({ x: p.x + dx, y: p.y + 160 });
const LETTER_HOME = hand(HERO, 40);
const LETTER_ROUTER = hand(ROUTER, 60);
const above = (p: XY, dy = 130): XY => ({ x: p.x, y: p.y - dy });

// The address bar: the port the browser fills in for you, shown as a ghost.
const UrlBar: React.FC<{ f: number }> = ({ f }) => {
  const http = f >= T.swapHttp;
  const ghost = http ? fade(f, T.ghost80, T.ghost80 + 12) : fade(f, T.ghost443, T.ghost443 + 12);
  const o = fade(f, T.urlIn, T.urlIn + 10) * (1 - fade(f, T.urlOut[0], T.urlOut[1]));
  return (
    <At {...URL} opacity={o} scale={pop(f, T.urlIn)}>
      <div
        style={{
          width: 820,
          height: 104,
          borderRadius: 52,
          backgroundColor: COLORS.surface,
          border: `3px solid ${COLORS.border}`,
          display: "flex",
          alignItems: "center",
          padding: "0 44px",
          boxSizing: "border-box",
          fontFamily: FONTS.mono,
          fontWeight: 500,
          fontSize: 40,
          color: COLORS.fg,
          whiteSpace: "pre",
        }}
      >
        {http ? "http://shop.example" : "https://shop.example"}
        <span
          style={{
            color: COLORS.accent,
            fontWeight: 700,
            opacity: 0.35 + 0.65 * ghost * (0.75 + 0.25 * Math.sin(f / 5)),
            visibility: ghost > 0 ? "visible" : "hidden",
          }}
        >
          {http ? ":80" : ":443"}
        </span>
      </div>
    </At>
  );
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const r = (a: number, b: number) => inside(f, a, b);
  const dim = 1 - fade(f, T.summary, T.summary + 15);
  const shopO = fade(f, 10, 22) * (1 - fade(f, T.setSwap[0], T.setSwap[0] + 20));
  const homeO = fade(f, T.setSwap[1] - 15, T.setSwap[1]);

  // --- windows ---
  const W443 = windowXY(SHOP, 1);
  const W80 = windowXY(SHOP, 0);
  const W8080 = windowXY(SHOP, 2);
  const W3000 = windowXY(HOME, 0);
  const W3001 = windowXY(HOME, 1);
  const NBW3000 = windowXY(NB_HOME, 0);
  const wave = (a: number) => Math.sin(fade(f, a - 8, a + 22) * Math.PI);
  const urlGlow443 = r(T.ghost443, T.swapHttp) ? 0.6 + 0.4 * Math.sin(f / 5) : 0;
  const urlGlow80 = r(T.ghost80, T.urlOut[1]) ? 0.6 + 0.4 * Math.sin(f / 5) : 0;
  const shopGlow = [
    Math.max(wave(T.winGlow[0]), urlGlow80),
    Math.max(wave(T.winGlow[1]), wave(T.portWrite + 10), urlGlow443),
    Math.max(wave(T.winGlow[2]), wave(T.badIn + 10), r(T.bounce, T.badOut[1]) ? 1 : 0),
  ];

  // --- the hero's first letter: door → back up a little → window 443 ---
  const door = doorXY(SHOP);
  const win443 = above(W443, 150);
  let letterXY: XY = LETTER_HOME;
  if (f < T.toDoor[0]) letterXY = lerp(LETTER_HOME, LETTER_ROUTER, prog(f, T.toRouter));
  else if (f < T.toWin[0]) letterXY = lerp(LETTER_ROUTER, door, prog(f, T.toDoor), 40);
  else letterXY = lerp(door, win443, prog(f, T.toWin), 30);
  const letterOn = r(T.letterIn, T.got + 12);

  // --- the bad letter (:8080) ---
  const badFrom = LETTER_HOME;
  const badXY = along([badFrom, LETTER_ROUTER, above(W8080, 150)], prog(f, T.badSend));

  // --- the localhost letter: never passes the router ---
  const lhFrom = { x: HERO.x + 220, y: HERO.y + 120 };
  const lhXY = along([lhFrom, { x: 520, y: 1110 }, above(W3000, 150)], prog(f, T.lhSend));

  // --- reply cards ---
  const replies: { span: number[]; from: XY; to: XY; text: string; accent?: boolean; arc?: number }[] = [
    { span: T.reply, from: above(W443, 120), to: hand(HERO, 170), text: "網頁 ✓", accent: true, arc: 60 },
    { span: T.lhReply, from: above(W3000, 120), to: hand(HERO, 170), text: "網頁 ✓", accent: true, arc: 40 },
    { span: T.share, from: hand(HERO, 150), to: { x: NB.x - 230, y: NB.y + 70 }, text: "localhost:3000", arc: 80 },
  ];

  // --- programs (clerks) ---
  const clerkAStart = { x: HERO.x + 200, y: HERO.y + 120 };
  const clerkAXY = lerp(clerkAStart, W3000, prog(f, T.clerkA), 60);
  const clerkBStart = { x: HERO.x + 230, y: HERO.y + 130 };
  const nearWin = { x: W3000.x + 60, y: W3000.y - 240 };
  let clerkBXY: XY;
  if (f < T.clerkBMove[0]) clerkBXY = lerp(clerkBStart, nearWin, prog(f, T.clerkBWalk), 40);
  else clerkBXY = lerp(nearWin, W3001, prog(f, T.clerkBMove), 50);
  const bump = fade(f, T.bump, T.bump + 4) - fade(f, T.bump + 4, T.bump + 14);

  // --- the neighbour's letter ---
  const nbLetterXY = lerp({ x: NB.x - 230, y: NB.y + 70 }, { x: NB_HOME.x - NB_HOME.width / 2 - 110, y: NBW3000.y - 20 }, prog(f, T.nbSend), 30);

  // --- faces ---
  const routerFace = r(T.toRouter[1] - 5, T.toDoor[1])
    ? "(・ω・)b"
    : r(T.badSend[0] + 15, T.badSend[1])
      ? "(・ω・)b"
      : r(T.lhSend[0] + 10, T.lhReply[1])
        ? "(・_・?)"
        : "(・_・)";
  const nbFace = f < T.share[1] ? "(・ω・)" : f < T.nbBounce ? "(＾▽＾)" : "(・_・;)";

  const stuckO = fade(f, T.stuck, T.stuck + 8) * (1 - fade(f, T.askEnd - 10, T.askEnd));
  const badBack = fade(f, T.badOut[0], T.badOut[1]);
  const nbHomeO = fade(f, T.nbIn, T.nbIn + 15);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        {/* cast */}
        <div style={{ opacity: pop(f, 6) }}>
          <Bystander {...ROUTER} label="路由器" face={routerFace} />
        </div>

        {/* set 1: the shop's computer */}
        {shopO > 0 && (
          <div style={{ opacity: shopO }}>
            <Building
              {...SHOP}
              name="shop.example"
              plate={SHOP_IP}
              open={[true, true, false]}
              glow={shopGlow}
              plateGlow={Math.sin(fade(f, T.toDoor[1] - 10, T.toDoor[1] + 25) * Math.PI)}
            />
            <Clerk x={W80.x} y={W80.y} face={r(T.ghost80, T.urlOut[1]) ? "(・ω・)ノ" : "(・_・)"} tag="80" />
            <Clerk x={W443.x} y={W443.y} face={r(T.got, T.reply[0] + 20) ? "(・ω・)b" : "(・_・)"} tag="443" />
          </div>
        )}
        {f >= T.stuck && f < T.askEnd && (
          <At x={door.x + 262} y={door.y - 10} scale={pop(f, T.stuck)} opacity={stuckO}>
            <Card text="要找哪個窗口？" />
          </At>
        )}

        {/* set 2: the hero's own computer */}
        {homeO > 0 && (
          <div style={{ opacity: homeO }}>
            <Building
              {...HOME}
              name="你的電腦"
              plate="127.0.0.1"
              open={[f >= T.clerkA[1], f >= T.clerkBMove[1]]}
              glow={[
                Math.max(wave(T.clerkA[1]), wave(T.lhGot), wave(T.bump)),
                wave(T.clerkBMove[1]),
              ]}
              plateGlow={Math.sin(fade(f, T.lhIn + 20, T.lhIn + 70) * Math.PI)}
            />
            <At x={HOME.x} y={HOME.y + 230}>
              <MonoLabel size={24} color={COLORS.muted}>
                = localhost
              </MonoLabel>
            </At>
          </div>
        )}

        {/* the hero types npm run dev */}
        {r(T.npm, T.lhIn) && (
          <At x={HERO.x + 300} y={HERO.y - 20} scale={pop(f, T.npm)} opacity={1 - fade(f, T.lhIn - 15, T.lhIn)}>
            <Card text="$ npm run dev" />
          </At>
        )}
        {f >= T.clerkA[0] - 10 && f >= T.setSwap[1] && (
          <Clerk
            {...clerkAXY}
            face={r(T.lhGot, T.lhReply[0] + 20) ? "(・ω・)b" : r(T.bump, T.clerkBMove[0]) ? "(｀・ω・)" : "(・ω・)"}
            tag="A"
            scale={pop(f, T.clerkA[0] - 10)}
          />
        )}
        {f >= T.clerkBIn && (
          <Clerk
            {...clerkBXY}
            face={r(T.bump, T.clerkBMove[0]) ? "(・_・;)" : "(・ω・)"}
            tag="B"
            scale={pop(f, T.clerkBIn)}
            bump={bump}
          />
        )}
        {r(T.bump, T.clerkBMove[0] + 10) && (
          <At x={W3000.x + 260} y={W3000.y - 240} scale={pop(f, T.bump)} opacity={1 - fade(f, T.clerkBMove[0], T.clerkBMove[0] + 10)}>
            <Card text="已被占用！" />
          </At>
        )}

        {/* the neighbour and their own computer */}
        {f >= T.nbIn && (
          <>
            <div style={{ opacity: pop(f, T.nbIn) }}>
              <Bystander {...NB} label="隔壁鄰居" face={nbFace} />
            </div>
            <div style={{ opacity: nbHomeO }}>
              <Building {...NB_HOME} name="鄰居的" plate="127.0.0.1" open={[false]} glow={[r(T.nbBounce, T.summary) ? 1 : 0]} />
            </div>
          </>
        )}

        {/* the URL bar: the port you never type */}
        {r(T.urlIn, T.urlOut[1]) && <UrlBar f={f} />}

        <Hero3D
          {...HERO}
          size={HERO_SIZE}
          beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)}
          tricks={[[KEY_POINT.on(T.npm), KEY_POINT.on(T.clerkA[1]), "loading"]]} // the project starts up
          opacity={KEY_POINT.heroOpacity(frame)}
        />

        {/* the hero's letter */}
        {letterOn && (
          <At {...letterXY} scale={pop(f, T.letterIn) * 0.85} opacity={1 - fade(f, T.got, T.got + 12)}>
            <PortLetter to="shop.example" ip={SHOP_IP} port={f >= T.portWrite ? "443" : undefined} portReveal={pop(f, T.portWrite)} />
          </At>
        )}

        {/* :8080 — nobody is at that window */}
        {r(T.badIn, T.badOut[1]) && (
          <At x={badXY.x} y={badXY.y + badBack * 80} scale={pop(f, T.badIn) * 0.85} opacity={1 - badBack}>
            <div style={{ position: "relative" }}>
              <PortLetter to="shop.example" ip={SHOP_IP} port="8080" />
              {f >= T.bounce && (
                <div style={{ position: "absolute", left: 110, top: 20, transform: `scale(${pop(f, T.bounce)})` }}>
                  <Cross size={80} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}
        {r(T.bounce, T.badOut[1]) && (
          <At x={W8080.x - 30} y={W8080.y - 300} scale={pop(f, T.bounce)} opacity={1 - badBack}>
            <Card text="拒絕連線" accent />
          </At>
        )}

        {/* localhost: the letter stays home */}
        {r(T.lhIn, T.lhGot + 12) && (
          <At {...lhXY} scale={pop(f, T.lhIn) * 0.85} opacity={1 - fade(f, T.lhGot, T.lhGot + 12)}>
            <PortLetter to="localhost" ip="127.0.0.1" port="3000" />
          </At>
        )}
        {r(T.lhSend[0] + 10, T.lhReply[1]) && (
          <At x={ROUTER.x} y={ROUTER.y - 175} scale={pop(f, T.lhSend[0] + 10)} opacity={1 - fade(f, T.lhReply[1] - 10, T.lhReply[1])}>
            <Card text="不用經過我？" />
          </At>
        )}

        {/* the neighbour's letter goes to their own computer */}
        {r(T.nbSend[0] - 10, T.summary - 20) && (
          <At
            x={nbLetterXY.x}
            y={nbLetterXY.y + fade(f, T.nbBounce + 50, T.nbBounce + 70) * 60}
            scale={pop(f, T.nbSend[0] - 10) * 0.7}
            opacity={1 - fade(f, T.nbBounce + 50, T.nbBounce + 70)}
          >
            <div style={{ position: "relative" }}>
              <PortLetter to="localhost" ip="127.0.0.1" port="3000" />
              {f >= T.nbBounce && (
                <div style={{ position: "absolute", left: 110, top: 20, transform: `scale(${pop(f, T.nbBounce)})` }}>
                  <Cross size={80} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}
        {r(T.nbBounce, T.summary) && (
          <At x={NB_HOME.x - NB_HOME.width / 2 - 110} y={NB_HOME.y + 130} scale={pop(f, T.nbBounce)}>
            <Card text="拒絕連線" accent />
          </At>
        )}

        {/* cards in flight */}
        {replies.map((c, i) =>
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
      </AbsoluteFill>

      {f >= T.summary && <Summary frame={f - T.summary} />}

      {/* the answer in one line, between the shop's computer and your own */}
      <KeyPoint hold={KEY_POINT} text={"IP 找到「哪台電腦」\nport 找到「哪個程式」"} act="look" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "門牌（IP）→ 哪台電腦", detail: "像地址，只帶你到這棟樓" },
  { n: "2", title: "窗口（port）→ 哪個程式", detail: "https 443、http 80 自動填" },
  { n: "3", title: "窗口要有程式在「監聽」", detail: "沒人顧可能連不上，同一窗口通常不能重複占用" },
  { n: "4", title: "localhost = 自己這台電腦", detail: "常見門牌 127.0.0.1，別人連不到" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>
        冒號後面的數字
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
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 48, color: COLORS.fg }}>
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
// Build it: curl shows the port, an empty window refuses, npm run dev takes
// a window (Next.js-style dev server messages).
// ---------------------------------------------------------------------------
const CMD = "$ curl -v https://example.com";
const OUTPUT = [
  "*   Trying 104.20.23.154:443...",
  "* Connected to example.com (104.20.23.154) port 443",
  " ",
  "$ curl http://localhost:3000",
  "curl: (7) Failed to connect to localhost port 3000",
  "      after 0 ms: Couldn't connect to server",
  " ",
  "$ npm run dev            # sample: Next.js-style",
  "  - Local:   http://localhost:3000",
  "$ npm run dev            # sample: 2nd project",
  "  ⚠ Port 3000 is in use, trying 3001 instead.",
];
const CALLOUTS = [
  { line: 1, at: 160, tag: "port 443", text: "沒寫 port，https 自動走「443」" },
  { line: 4, at: 230, tag: "(7)", text: "連線失敗，可能沒人在監聽" },
  { line: 8, at: 300, tag: "Local", text: "示意：這個專案坐 3000 號窗口" },
  { line: 10, at: 370, tag: "in use", text: "示意：工具發現被占用，改試 3001" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "click.wav", at: H0 + 30, volume: 0.6 }, // Enter
  { file: "pop.wav", at: H0 + 110, volume: 0.4 }, // what's :3000?
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.letterIn), volume: 0.4 },
  { file: "alert.wav", at: S0 + KEY_POINT.on(T.stuck), volume: 0.35 }, // which window?
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.winGlow[0]), volume: 0.3 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.winGlow[1]), volume: 0.3 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.winGlow[2]), volume: 0.3 },
  { file: "click.wav", at: S0 + KEY_POINT.on(T.portWrite), volume: 0.5 }, // :443 written
  { file: "confirm.wav", at: S0 + KEY_POINT.on(T.got), volume: 0.45 },
  { file: "success.wav", at: S0 + KEY_POINT.on(T.reply[1]), volume: 0.4 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.urlIn), volume: 0.4 },
  { file: "click.wav", at: S0 + KEY_POINT.on(T.ghost443), volume: 0.45 },
  { file: "click.wav", at: S0 + KEY_POINT.on(T.ghost80), volume: 0.45 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.badIn), volume: 0.4 },
  { file: "alert.wav", at: S0 + KEY_POINT.on(T.bounce), volume: 0.4 }, // refused
  { file: "click.wav", at: S0 + KEY_POINT.on(T.npm), volume: 0.55 }, // npm run dev
  { file: "confirm.wav", at: S0 + KEY_POINT.on(T.clerkA[1]), volume: 0.4 }, // program sits down
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.lhIn), volume: 0.4 },
  { file: "success.wav", at: S0 + KEY_POINT.on(T.lhReply[1]), volume: 0.4 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.clerkBIn), volume: 0.4 },
  { file: "alert.wav", at: S0 + KEY_POINT.on(T.bump), volume: 0.4 }, // in use
  { file: "confirm.wav", at: S0 + KEY_POINT.on(T.clerkBMove[1]), volume: 0.4 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.nbIn), volume: 0.4 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(T.share[0]), volume: 0.35 },
  { file: "alert.wav", at: S0 + KEY_POINT.on(T.nbBounce), volume: 0.4 }, // friend can't reach it
  { file: "success.wav", at: S0 + KEY_POINT.on(T.summary) + 10, volume: 0.4 },
  { file: "confirm.wav", at: AT.build + 160, volume: 0.45 },
];

export const PortShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.askEnd, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="port-short-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={3} title={"網址後面的「:3000」\n是什麼？"} />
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
          calloutTop: 1150,
          calloutGap: 18,
          calloutPadY: 22,
          tagWidth: 150,
          dimComments: false,
        }}
      />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="網址後面的數字是什麼？"
        titleSize={76}
        subtitle="門牌找到哪台電腦，port 找到哪個程式"
        chips={["門牌 IP", "窗口 port", "localhost"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
