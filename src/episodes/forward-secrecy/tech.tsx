// Scenes 3–6: Ask why, Pin it down, Build it, and the two endings.
import { AbsoluteFill, Easing } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { Logo } from "../../brand/Logo";
import { COLORS, FONTS } from "../../brand/tokens";
import {
  Bucket,
  Candle,
  CopperKey,
  DrawerFront,
  Drop,
  GoldSeal,
  IronKey,
  Jar,
  Lighthouse,
  MIX,
  NoticeBoard,
  PALETTE,
  Padlock,
  Raven,
  Box,
} from "./art";
import { F6A_1, F6B_1 } from "./fable2";
import { Sprite } from "./collage";
import type { Shot } from "./types";
import {
  Art,
  Caption,
  Card,
  lerp,
  MonoLabel,
  PropMorph,
  ramp,
  SceneTag,
  Stage,
  Terminal,
  usePop,
  useSec,
} from "./ui";

const Tech: React.FC<{ n: number; label: string; children: React.ReactNode }> = ({
  n,
  label,
  children,
}) => (
  <AbsoluteFill>
    <BrandBackground />
    <SceneTag n={n} label={label} />
    {children}
  </AbsoluteFill>
);

const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...style }}>
    {children}
  </AbsoluteFill>
);

const Title: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({
  children,
  size = 64,
  style,
}) => (
  <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: size, color: COLORS.fg, ...style }}>
    {children}
  </div>
);

// The curious orange dot with a speech bubble.
const DotAsks: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const t = useSec();
  const pop = usePop(at);
  const typed = Math.floor(Math.max(0, t - at - 0.3) * 14);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, transform: `scale(${pop})` }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.accent }} />
      <div
        style={{
          backgroundColor: COLORS.fg,
          color: COLORS.bg,
          fontFamily: FONTS.display,
          fontWeight: 700,
          fontSize: 56,
          padding: "18px 34px",
          borderRadius: 28,
          minWidth: 60,
        }}
      >
        {text.slice(0, typed) || " "}
      </div>
    </div>
  );
};

// Mini drawer wall used by 3-2: all open (glowing) or all locked.
const MiniWall: React.FC<{ name: string; open: boolean }> = ({ name, open }) => (
  <Art w={620} h={460} vb="0 0 620 460">
    {Array.from({ length: 3 }).map((_, r) =>
      Array.from({ length: 4 }).map((__, c) => (
        <DrawerFront
          key={`${r}-${c}`}
          x={90 + c * 146}
          y={110 + r * 120}
          w={132}
          h={104}
          label=""
          state={open ? "open" : "locked"}
          glow={open ? 0.7 : 0}
        />
      )),
    )}
    <text x={310} y={440} textAnchor="middle" fontSize={40} fontWeight={700} fill={PALETTE.paper} fontFamily="'Noto Sans TC', sans-serif">
      {name}
    </text>
  </Art>
);

// ---------------------------------------------------------------------------
// Scene 3 — Ask why
// ---------------------------------------------------------------------------
const S3_1: React.FC = () => {
  const t = useSec();
  const k = ramp(t, 0.2, 1.6);
  return (
    <Tech n={3} label="Ask why">
      <Center>
        <div
          style={{
            width: lerp(1920, 900, k),
            height: lerp(1080, 506, k),
            borderRadius: lerp(0, 28, k),
            overflow: "hidden",
            border: `2px solid ${COLORS.border}`,
          }}
        >
          <Stage bg={PALETTE.night2} camera={{ x: 960, y: 540, zoom: 1 }}>
            <Lighthouse x={960} y={900} s={1.4} beam={200 + t * 20} />
          </Stage>
        </div>
      </Center>
    </Tech>
  );
};

const S3_2: React.FC = () => {
  const t = useSec();
  return (
    <Tech n={3} label="Ask why">
      <div style={{ position: "absolute", top: 150, left: 110, opacity: ramp(t, 0.2, 0.8) }}>
        <MiniWall name="老秤：全部解開" open />
      </div>
      <div style={{ position: "absolute", top: 150, right: 110, opacity: ramp(t, 0.6, 1.2) }}>
        <MiniWall name="小芸：一封都沒破" open={false} />
      </div>
      <div style={{ position: "absolute", top: 680, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <DotAsks text="Ask why?" at={2.5} />
      </div>
    </Tech>
  );
};

const S3_3: React.FC = () => {
  const t = useSec();
  const k = ramp(t, 0.3, 1.2);
  const pulse = 1 + 0.08 * Math.sin(t * 5) * ramp(t, 2, 3);
  return (
    <Tech n={3} label="Ask why">
      <Center>
        <div
          style={{
            width: 1300,
            height: 110,
            borderRadius: 55,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.border}`,
            display: "flex",
            alignItems: "center",
            gap: 28,
            padding: "0 44px",
            opacity: k,
            transform: `translateY(${(1 - k) * 40}px)`,
          }}
        >
          <div style={{ transform: `scale(${pulse})` }}>
            <Art w={60} h={70} vb="-60 -70 120 150">
              <Padlock x={0} y={0} />
            </Art>
          </div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 46, color: COLORS.fg }}>
            <span style={{ color: COLORS.accent }}>https://</span>example.com
          </div>
        </div>
      </Center>
    </Tech>
  );
};

// ---------------------------------------------------------------------------
// Scene 4 — Pin it down
// ---------------------------------------------------------------------------
const S4_1: React.FC = () => {
  const t = useSec();
  const flip = ramp(t, 0.8, 1.8);
  const under = ramp(t, 3.2, 4.2);
  const showFront = flip < 0.5;
  return (
    <Tech n={4} label="Pin it down">
      {showFront ? (
        <Stage bg="transparent">
          <g transform={`translate(960 600) scale(1 ${1 - flip * 2}) translate(-960 -600)`}>
            <NoticeBoard x={960} y={700} s={1.2}>
              <text x={0} y={-90} textAnchor="middle" fontSize={44} fill={PALETTE.night} fontFamily="'Noto Sans TC', sans-serif">
                長堤港新規矩
              </text>
            </NoticeBoard>
          </g>
        </Stage>
      ) : (
        <Center>
          <div style={{ transform: `scaleY(${(flip - 0.5) * 2})`, textAlign: "center" }}>
            <Title size={128}>前向保密</Title>
            <div style={{ fontFamily: FONTS.mono, fontSize: 52, color: COLORS.muted, marginTop: 10 }}>
              Forward Secrecy
            </div>
            <div style={{ height: 8, marginTop: 26, backgroundColor: COLORS.accent, width: `${under * 100}%` }} />
          </div>
        </Center>
      )}
    </Tech>
  );
};

const S4_2: React.FC = () => {
  const t = useSec();
  const disks = Math.floor(ramp(t, 4, 16) * 8);
  return (
    <Tech n={4} label="Pin it down">
      <div style={{ position: "absolute", left: 220, top: 260, display: "flex", gap: 140, alignItems: "center" }}>
        <PropMorph
          at={2}
          prop={
            <Art w={300} h={300} vb="-160 -300 320 320">
              <Raven x={0} y={0} s={0.9} />
            </Art>
          }
          term="被動監聽者"
          sub="passive eavesdropper"
        />
        <div style={{ display: "flex", flexDirection: "column-reverse", gap: 10 }}>
          {Array.from({ length: disks }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 480,
                height: 54,
                borderRadius: 27,
                backgroundColor: COLORS.surface,
                border: `2px solid ${COLORS.border}`,
                fontFamily: FONTS.mono,
                fontSize: 26,
                color: COLORS.muted,
                display: "flex",
                alignItems: "center",
                paddingLeft: 20,
              }}
            >
              encrypted.pcap · {2015 + i}
            </div>
          ))}
        </div>
      </div>
      {t > 8 && <Caption text="Harvest now, decrypt later" pos="tr" at={8.2} mono size={40} />}
    </Tech>
  );
};

const StepCard: React.FC<{ n: number; at: number; children: React.ReactNode; title: string }> = ({
  n,
  at,
  children,
  title,
}) => {
  const t = useSec();
  const k = ramp(t, at - 1.5, at - 0.8);
  return (
    <Card style={{ width: 460, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }} highlight={t > at && t < at + 9}>
      <MonoLabel size={22}>Step {String(n).padStart(2, "0")}</MonoLabel>
      <div style={{ fontFamily: FONTS.body, fontSize: 30, color: COLORS.muted, margin: "10px 0 14px" }}>{title}</div>
      {children}
    </Card>
  );
};

const S4_3: React.FC = () => {
  const t = useSec();
  return (
    <Tech n={4} label="Pin it down">
      <div style={{ position: "absolute", top: 140, left: 110 }}>
        <Title size={56}>老秤的做法 = RSA 金鑰交換</Title>
        <div style={{ fontFamily: FONTS.mono, fontSize: 28, color: COLORS.muted, marginTop: 8 }}>
          RSA key transport · TLS 1.2 以前常見
        </div>
      </div>
      <div style={{ position: "absolute", top: 340, left: 110, right: 110, display: "flex", justifyContent: "space-between" }}>
        <StepCard n={1} at={4} title="瀏覽器產生秘密">
          <PropMorph at={4} term="premaster secret" sub="小銅鑰匙" prop={<Art w={300} h={200} vb="-120 -100 240 200"><CopperKey x={-50} y={0} s={2} /></Art>} />
        </StepCard>
        <StepCard n={2} at={14} title="用伺服器公鑰鎖起來">
          <PropMorph at={14} term="RSA 公鑰加密" sub="扣上老秤的掛鎖" prop={<Art w={300} h={220} vb="-120 -120 240 220"><Box x={0} y={40} s={1.1} /></Art>} />
        </StepCard>
        <StepCard n={3} at={24} title="伺服器用私鑰打開">
          <PropMorph at={24} term="RSA 私鑰解密" sub="黑鐵鑰匙開盒" prop={<Art w={300} h={200} vb="-80 -100 300 200"><IronKey x={0} y={0} s={1} /></Art>} />
        </StepCard>
      </div>
    </Tech>
  );
};

const S4_4: React.FC = () => {
  const t = useSec();
  const draw = ramp(t, 1, 3);
  const cut = ramp(t, 8, 8.8);
  const lineColor = cut > 0 ? PALETTE.danger : COLORS.accent;
  return (
    <Tech n={4} label="Pin it down">
      <Stage bg="transparent">
        <IronKey x={820} y={560} s={1.6} />
        {[-1, 1].map((dir) => (
          <path
            key={dir}
            d={`M1180 560 C1300 560 1300 ${560 + dir * 200} ${1420 + cut * 30} ${560 + dir * 200}`}
            stroke={lineColor}
            strokeWidth={8}
            fill="none"
            pathLength={1}
            strokeDasharray={cut > 0 ? "0.45 0.1 0.45" : 1}
            strokeDashoffset={cut > 0 ? 0 : 1 - draw}
          />
        ))}
        <text x={1460} y={375} fontSize={56} fontWeight={700} fill={COLORS.fg} fontFamily="'Noto Sans TC', sans-serif" opacity={draw}>
          身分
        </text>
        <text x={1460} y={775} fontSize={56} fontWeight={700} fill={COLORS.fg} fontFamily="'Noto Sans TC', sans-serif" opacity={draw}>
          秘密
        </text>
      </Stage>
      <Caption text="身分 + 秘密 = 同一把鑰匙" pos="top" at={3.5} size={48} />
    </Tech>
  );
};

const MathCol: React.FC<{ at: number; term: string; sub: string; prop: React.ReactNode }> = ({ at, term, sub, prop }) => {
  const t = useSec();
  return (
    <div style={{ opacity: ramp(t, at - 2, at - 1.4) }}>
      <PropMorph at={at} term={term} sub={sub} prop={prop} style={{ width: 380, height: 380 }} />
    </div>
  );
};

const S4_5: React.FC = () => (
  <Tech n={4} label="Pin it down">
    <div style={{ position: "absolute", top: 140, left: 110 }}>
      <Title size={56}>小芸的做法 = ECDHE</Title>
      <div style={{ fontFamily: FONTS.mono, fontSize: 28, color: COLORS.muted, marginTop: 8 }}>
        Ephemeral (Elliptic-Curve) Diffie-Hellman
      </div>
    </div>
    <div style={{ position: "absolute", top: 380, left: 90, right: 90, display: "flex", justifyContent: "space-between" }}>
      <MathCol at={4} term="g" sub="公開參數（底色）" prop={<Art w={300} h={300} vb="-150 -300 300 320"><Bucket x={0} y={0} s={1.1} /></Art>} />
      <MathCol at={11} term="a , b" sub="短暫私密值（染料）" prop={<Art w={300} h={300} vb="-150 -150 300 300"><Drop x={-50} y={0} s={2.4} fill={PALETTE.dyeA} /><Drop x={50} y={0} s={2.4} fill={PALETTE.dyeB} /></Art>} />
      <MathCol at={19} term="gᵃ , gᵇ" sub="交換的 key share（罐子）" prop={<Art w={300} h={300} vb="-170 -280 340 300"><Jar x={-75} y={0} s={1} fill={MIX.a} /><Jar x={75} y={0} s={1} fill={MIX.b} /></Art>} />
      <MathCol at={29} term="gᵃᵇ" sub="共享秘密（同一個顏色）" prop={<Art w={300} h={300} vb="-150 -280 300 300"><Jar x={0} y={0} s={1.2} fill={MIX.final} /></Art>} />
    </div>
  </Tech>
);

const S4_6: React.FC = () => {
  const t = useSec();
  return (
    <Tech n={4} label="Pin it down">
      <Center style={{ flexDirection: "row", gap: 120 }}>
        <PropMorph
          at={4}
          term="CertificateVerify"
          sub="伺服器對握手內容簽章"
          prop={<Art w={300} h={300} vb="-150 -280 300 300"><Jar x={0} y={0} s={1.2} fill={MIX.a} sealed={1} /></Art>}
          style={{ width: 520, height: 360 }}
        />
        <div style={{ opacity: ramp(t, 7, 7.8) }}>
          <Card highlight>
            <MonoLabel size={22}>Long-term key</MonoLabel>
            <Title size={60} style={{ marginTop: 12 }}>長期私鑰 = 只簽章</Title>
            <div style={{ fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted, marginTop: 14 }}>
              不參與加密 session key
            </div>
          </Card>
        </div>
      </Center>
      <div style={{ position: "absolute", left: 160, top: 640, opacity: ramp(t, 1, 1.6) }}>
        <Art w={200} h={200} vb="-100 -150 200 200"><GoldSeal x={0} y={30} s={1} /></Art>
      </div>
    </Tech>
  );
};

const S4_7: React.FC = () => {
  const t = useSec();
  const gone = ramp(t, 6, 7.5);
  return (
    <Tech n={4} label="Pin it down">
      <Center style={{ flexDirection: "row", gap: 140 }}>
        <PropMorph
          at={2}
          term="ephemeral"
          sub="用完即丟"
          prop={<Art w={300} h={300} vb="-150 -150 300 300"><Drop x={0} y={0} s={3} fill={PALETTE.dyeA} /></Art>}
          style={{ width: 420 }}
        />
        <div style={{ fontFamily: FONTS.mono, fontSize: 40, lineHeight: 1.7, color: COLORS.fg }}>
          {["a", "b", "session key"].map((name) => (
            <div key={name} style={{ opacity: 1 - gone * 0.75, textDecoration: gone > 0.5 ? "line-through" : "none" }}>
              <span style={{ color: COLORS.muted }}>delete</span> {name}
            </div>
          ))}
        </div>
      </Center>
    </Tech>
  );
};

const S4_8: React.FC = () => {
  const t = useSec();
  const strike = ramp(t, 8, 9);
  const row = (label: string, struck: boolean) => (
    <div style={{ position: "relative", fontFamily: FONTS.mono, fontSize: 36, color: struck && strike > 0 ? COLORS.muted : COLORS.fg, margin: "18px 0" }}>
      {label}
      {struck && (
        <div style={{ position: "absolute", left: 0, top: "50%", height: 5, width: `${strike * 100}%`, backgroundColor: PALETTE.danger }} />
      )}
    </div>
  );
  return (
    <Tech n={4} label="Pin it down">
      <Center style={{ flexDirection: "row", gap: 80, alignItems: "center" }}>
        <Card style={{ width: 620 }}>
          <MonoLabel size={24} color={COLORS.muted}>TLS 1.2</MonoLabel>
          {row("RSA key transport", true)}
          {row("(EC)DHE", false)}
        </Card>
        <Card style={{ width: 620, opacity: ramp(t, 10, 11) }} highlight>
          <MonoLabel size={24}>TLS 1.3</MonoLabel>
          {row("(EC)DHE only", false)}
          <div style={{ fontFamily: FONTS.body, fontSize: 30, color: COLORS.muted }}>前向保密成為預設</div>
        </Card>
      </Center>
      <Caption text="TLS 1.3 · RFC 8446 · 2018" pos="top" at={11.5} mono size={40} />
    </Tech>
  );
};

// ---------------------------------------------------------------------------
// Scene 5 — Build it
// ---------------------------------------------------------------------------
const S5_1: React.FC = () => (
  <Tech n={5} label="Build it">
    <Center>
      <Title size={140}>Build it</Title>
      <div style={{ fontFamily: FONTS.body, fontSize: 40, color: COLORS.muted, marginTop: 16 }}>
        來抓一個真的小芸
      </div>
    </Center>
  </Tech>
);

// Stand-in for the screen recording of Chrome DevTools → Security.
const S5_2: React.FC = () => {
  const t = useSec();
  const hot = ramp(t, 10, 11);
  const mark = (s: string) => (
    <span style={{ color: COLORS.fg, backgroundColor: `rgba(255,106,0,${0.25 * hot})`, outline: `3px solid rgba(255,106,0,${hot})`, borderRadius: 6, padding: "0 6px" }}>
      {s}
    </span>
  );
  return (
    <Tech n={5} label="Build it">
      <Center>
        <div style={{ width: 1440, borderRadius: 18, overflow: "hidden", border: `2px solid ${COLORS.border}`, backgroundColor: "#0A1520" }}>
          <div style={{ display: "flex", gap: 36, padding: "16px 28px", backgroundColor: COLORS.bg2, fontFamily: FONTS.mono, fontSize: 24, color: COLORS.muted }}>
            <span>Elements</span><span>Console</span><span>Network</span>
            <span style={{ color: COLORS.fg, borderBottom: `3px solid ${COLORS.accent}` }}>Security</span>
          </div>
          <div style={{ padding: "40px 48px", fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.7, color: COLORS.muted }}>
            <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 40, color: COLORS.fg }}>Connection</div>
            The connection to this site is encrypted and authenticated using {mark("TLS 1.3")}, {mark("X25519MLKEM768")}, and {mark("AES_128_GCM")}.
          </div>
        </div>
        <div style={{ marginTop: 26, fontFamily: FONTS.mono, fontSize: 22, color: COLORS.muted }}>
          // 示意畫面：正式版換成錄影當天的實際螢幕錄影
        </div>
      </Center>
    </Tech>
  );
};

const S5_3: React.FC = () => (
  <Tech n={5} label="Build it">
    <Center>
      <PropMorph
        at={1}
        reverse
        term="X25519"
        sub="金鑰交換用的曲線"
        prop={<Art w={360} h={360} vb="-150 -280 300 300"><Jar x={0} y={0} s={1.2} fill={MIX.final} /></Art>}
        style={{ width: 600, height: 420 }}
      />
    </Center>
    <Caption text="X25519 = 染缸" pos="top" at={3} />
  </Tech>
);

const OPENSSL_OUT = [
  "CONNECTION ESTABLISHED",
  "Protocol version: TLSv1.3",
  "Ciphersuite: TLS_AES_256_GCM_SHA384",
  "Peer certificate: CN = example.com",
  "Hash used: SHA256",
  "Signature type: ECDSA",
  "Verification: OK",
  "Server Temp Key: X25519, 253 bits",
];

const S5_4: React.FC = () => (
  <Tech n={5} label="Build it">
    <Center>
      <Terminal
        command="openssl s_client -connect example.com:443 -brief"
        output={OPENSSL_OUT}
        glow={["Protocol version: TLSv1.3", "Server Temp Key: X25519, 253 bits"]}
      />
      <div style={{ marginTop: 22, fontFamily: FONTS.mono, fontSize: 22, color: COLORS.muted }}>
        // 輸出以錄影當天實際結果為準
      </div>
    </Center>
  </Tech>
);

const S5_5: React.FC = () => {
  const t = useSec();
  const split = ramp(t, 3, 4.5);
  const join = ramp(t, 9, 10.5);
  const gap = (split - join) * 120;
  const piece = (label: string, color: string) => (
    <div style={{ padding: "26px 44px", borderRadius: 20, backgroundColor: color, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 60, color: COLORS.bg }}>
      {label}
    </div>
  );
  return (
    <Tech n={5} label="Build it">
      <Center style={{ flexDirection: "row", gap }}>
        {piece("X25519", COLORS.accent)}
        <div style={{ fontFamily: FONTS.mono, fontSize: 60, color: COLORS.fg, opacity: split }}>+</div>
        {piece("ML-KEM", COLORS.fg)}
      </Center>
      <Caption text="X25519 + ML-KEM" pos="top" at={4.5} mono size={44} />
    </Tech>
  );
};

// ---------------------------------------------------------------------------
// Scene 6 — endings
// ---------------------------------------------------------------------------
const Cellar: React.FC<{ children: React.ReactNode; zoom?: number }> = ({ children, zoom = 1 }) => (
  <Stage bg={PALETTE.night2} camera={{ x: 960, y: 560, zoom }}>
    {children}
  </Stage>
);

const S6A_1: React.FC = () => {
  const t = useSec();
  const put = ramp(t, 1, 3.5);
  const label = ramp(t, 5, 6.5);
  return (
    <Cellar zoom={lerp(1, 1.08, ramp(t, 0, 12))}>
      <DrawerFront x={1180} y={540} w={560} h={300} label="小芸" state="locked" />
      <Raven x={560} y={920} s={1.3} />
      <Jar x={lerp(760, 1120, put)} y={lerp(860, 660, put)} s={0.8 * (1 - put * 0.6)} fill={MIX.final} sealed={1} o={1 - ramp(t, 3.3, 3.6)} />
      <g opacity={label} transform={`translate(1180 ${380 + (1 - label) * 20})`}>
        <rect x={-150} y={-44} width={300} height={88} rx={6} fill={PALETTE.paper} />
        <text x={0} y={16} textAnchor="middle" fontSize={48} fontWeight={700} fill={PALETTE.night} fontFamily="'Noto Sans TC', sans-serif">
          等量子
        </text>
      </g>
    </Cellar>
  );
};

const Summary: React.FC = () => {
  const t = useSec();
  const apart = ramp(t, 1.5, 3);
  return (
    <Tech n={6} label="Wrap up">
      <Center style={{ flexDirection: "row", gap: 40 + apart * 140 }}>
        <Card><Title size={64}>我是誰</Title></Card>
        <div style={{ fontFamily: FONTS.mono, fontSize: 90, color: COLORS.accent, opacity: apart }}>≠</div>
        <Card><Title size={64}>我們說了什麼</Title></Card>
      </Center>
    </Tech>
  );
};

const S6A_3: React.FC = () => {
  const t = useSec();
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Stage bg="transparent">
        <Lighthouse x={560} y={900} s={1.2} beam={200 + t * 20} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={1300} cy={380} r={80 + ((t * 60 + i * 70) % 210)} fill="none" stroke={COLORS.accent} strokeWidth={4} opacity={1 - ((t * 60 + i * 70) % 210) / 210} />
        ))}
        <circle cx={1300} cy={380} r={70} fill={COLORS.accent} />
        <text x={1300} y={410} textAnchor="middle" fontSize={90} fontWeight={700} fill={COLORS.bg} fontFamily="'Space Grotesk'">?</text>
      </Stage>
      <div style={{ position: "absolute", left: 1000, top: 540, opacity: ramp(t, 1, 2) }}>
        <MonoLabel size={26}>Next episode</MonoLabel>
        <Title size={64} style={{ marginTop: 10 }}>後量子密碼</Title>
        <div style={{ fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted, marginTop: 14 }}>🔔 訂閱一起問為什麼</div>
      </div>
    </AbsoluteFill>
  );
};

const S6B_1: React.FC = () => {
  const t = useSec();
  const close = ramp(t, 1, 2.5);
  const out = ramp(t, 4, 5);
  const walk = ramp(t, 6, 10, Easing.inOut(Easing.sin));
  return (
    <Stage bg={PALETTE.night2}>
      <rect x={0} y={0} width={1920} height={1080} fill="#000" opacity={out * 0.55} />
      <DrawerFront x={1180} y={540} w={560} h={300} label="小芸" state={close > 0.5 ? "locked" : "plain"} />
      <Candle x={760} y={860} out={out} flicker={Math.sin(t * 11)} />
      <Raven x={lerp(560, -260, walk)} y={920} s={1.3} quill={false} o={1 - out * 0.4} />
      {/* the beam keeps sweeping through the window */}
      <rect x={1500} y={120} width={260} height={180} rx={8} fill="#0A0F16" stroke={PALETTE.wood} strokeWidth={6} />
      <rect x={1500} y={120} width={260} height={180} rx={8} fill={PALETTE.candle} opacity={0.35 * Math.max(0, Math.sin(t * 1.6))} />
    </Stage>
  );
};

const EndCard: React.FC = () => {
  const t = useSec();
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Center>
        <div style={{ opacity: ramp(t, 0.1, 0.7) }}>
          <Logo variant="stacked" height={220} style={{ margin: "0 auto" }} />
        </div>
        <Title size={56} style={{ marginTop: 50, opacity: ramp(t, 0.6, 1.2) }}>
          你最近對什麼問過「為什麼」？
        </Title>
        <div style={{ fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted, marginTop: 18, opacity: ramp(t, 1, 1.6) }}>
          留言告訴我 · 🔔 訂閱一起問為什麼
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// 4-5: Ah Shu = the key leak; it only hurts once it meets the recording.
const S4_Leak: React.FC = () => {
  const t = useSec();
  const move = ramp(t, 6, 9);
  const red = ramp(t, 9.5, 10.2);
  const causes = ["Heartbleed（2014）", "伺服器被入侵", "內部人員帶走"];
  return (
    <Tech n={4} label="Pin it down">
      {causes.map((c, i) => (
        <div key={c} style={{ position: "absolute", left: 140, top: 300 + i * 130, opacity: ramp(t, 0.6 + i * 0.7, 1.1 + i * 0.7) }}>
          <Card style={{ width: 520 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 36, color: COLORS.fg }}>{c}</div>
          </Card>
        </div>
      ))}
      <Sprite n="key-iron" x={lerp(900, 1340, move)} y={600} h={200} f="none" shadow={false} r={30} />
      <div style={{ position: "absolute", left: 1380, top: 330, width: 400, height: 420, borderRadius: 18, border: `3px solid ${red > 0 ? "#E5484D" : COLORS.border}`, background: COLORS.surface, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: 260, height: 46, borderRadius: 10, background: red > 0 ? `rgba(229,72,77,${0.3 + red * 0.5})` : "rgba(255,255,255,0.1)" }} />
        ))}
        <div style={{ fontFamily: FONTS.body, fontSize: 30, color: COLORS.muted, marginTop: 10 }}>錄下的流量</div>
      </div>
      <Caption text="私鑰外洩 + 錄下的流量 = 過去失守" pos="top" at={10} size={46} />
    </Tech>
  );
};

// 4-9: the raven's price list as a balance.
const S4_Scale: React.FC = () => {
  const t = useSec();
  const tilt = 14 * ramp(t, 1.5, 3.5);
  const dy = Math.sin((tilt * Math.PI) / 180) * 330;
  return (
    <Tech n={4} label="Pin it down">
      <div style={{ position: "absolute", left: 955, top: 420, width: 10, height: 460, background: "#C9A25A" }} />
      <div style={{ position: "absolute", left: 620, top: 410, width: 680, height: 14, background: "#C9A25A", borderRadius: 7, transform: `rotate(${-tilt}deg)`, transformOrigin: "50% 50%" }} />
      <div style={{ position: "absolute", left: 0, top: dy }}>
        <Sprite n="coinbag" x={640} y={430} h={170} f="none" shadow={false} />
        <Sprite n="key-iron" x={640} y={300} h={110} f="none" shadow={false} r={20} />
        <div style={{ position: "absolute", left: 470, top: 450, fontFamily: FONTS.body, fontSize: 32, color: COLORS.fg, whiteSpace: "nowrap" }}>沒有前向保密</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: -dy }}>
        <Sprite n="coin" x={1280} y={430} h={60} f="none" shadow={false} />
        <Sprite n="seal" x={1280} y={370} h={80} f="none" shadow={false} />
        <div style={{ position: "absolute", left: 1150, top: 450, fontFamily: FONTS.body, fontSize: 32, color: COLORS.fg, whiteSpace: "nowrap" }}>有前向保密</div>
      </div>
      <Caption text="沒有前向保密的私鑰 = 整個過去" pos="top" at={4} size={46} />
    </Tech>
  );
};

export const SCENE_3: Shot[] = [
  { id: "3-1", sec: 8, V: S3_1 },
  { id: "3-2", sec: 12, say: "同樣是傳家寶被偷，為什麼老秤的十年全毀，小芸的十年一封都沒破？", V: S3_2 },
  { id: "3-3", sec: 8, say: "這不只是一個故事。你每次打開 HTTPS 網站，瀏覽器都在做小芸做的事。", V: S3_3 },
];

export const SCENE_4: Shot[] = [
  { id: "4-1", sec: 15, say: "密碼學家替小芸的做法取了一個名字：前向保密。就算伺服器的私鑰將來被偷，過去錄下的連線也解不開。", V: S4_1 },
  { id: "4-2", sec: 20, say: "渡鴉坐在每艘船都得經過的燈塔上。真實世界的監聽者，坐在流量必經的節點上。他們的策略叫「先收集，後解密」：今天先錄，等哪天拿到鑰匙再說。", V: S4_2 },
  { id: "4-3", sec: 35, say: "老秤的做法，就是 TLS 1.2 以前常見的 RSA 金鑰交換。瀏覽器產生一個秘密，用伺服器的公鑰鎖起來送過去，只有伺服器的私鑰打得開。", V: S4_3 },
  { id: "4-4", sec: 15, say: "問題在於，同一把私鑰扛了兩件事：證明伺服器是誰，也保護每一次的秘密。", V: S4_4 },
  { id: "4-5", sec: 15, say: "阿鼠就是私鑰外洩。可能是漏洞，像 2014 年的 Heartbleed，也可能是內部人員。真正的災難，是外洩的私鑰落到手上有錄音的人那裡。", V: S4_Leak },
  { id: "4-6", sec: 40, say: "小芸的做法叫 ECDHE，短暫的 Diffie-Hellman。雙方各自產生用完即丟的私密值，只交換公開的一半，再各自算出同一個共享秘密。旁觀者只看得到公開的那一半，算不出秘密。", V: S4_5 },
  { id: "4-7", sec: 15, say: "伺服器的長期私鑰只拿來簽章，證明這組公開值真的是它送的，防止有人半路掉包。", V: S4_6 },
  { id: "4-8", sec: 10, say: "連線一結束，短暫私密值就刪掉。連伺服器自己，都算不回當年的 session key。", V: S4_7 },
  { id: "4-9", sec: 10, say: "這也是為什麼，渡鴉為鐵鑰付了一大袋金幣，金印只多加幾枚。沒有前向保密的私鑰，等於整個過去。", V: S4_Scale },
  { id: "4-10", sec: 15, say: "港務長的新規矩，就是 2018 年的 TLS 1.3：直接拿掉老秤的做法，所有完整握手都必須用 (EC)DHE。連老秤都過海學了調色。", V: S4_8 },
];

export const scene5 = (ending: "A" | "B"): Shot[] => [
  { id: "5-1", sec: 8, say: "好，故事講完了，我們來抓一個真的小芸。", V: S5_1 },
  { id: "5-2", sec: 27, say: "打開開發者工具的安全性面板，你會看到三個關鍵字：TLS 1.3、金鑰交換用的曲線，和加密演算法。", V: S5_2 },
  { id: "5-3", sec: 10, say: "中間那個 X25519，就是小芸的染缸：每次連線現調、用完就倒。", V: S5_3 },
  { id: "5-4", sec: 20, say: "工程師也可以用 openssl 自己握手。這兩行告訴你：這次連線用的是 TLS 1.3，而且金鑰是現調的。", V: S5_4 },
  {
    id: "5-5",
    sec: 15,
    say:
      ending === "A"
        ? "如果你看到的曲線名稱後面多了 MLKEM，恭喜，你的小芸連未來的量子電腦都在防。這個我們留到結尾說。"
        : "如果你看到的曲線名稱後面多了 MLKEM，恭喜，你的小芸連未來的量子電腦都在防。那是另一個故事了。",
    V: S5_5,
  },
];

const SUMMARY_SAY = "前向保密，就是把「我是誰」和「我們說了什麼」拆開，讓今天的失竊，不會回頭毀掉昨天的秘密。";

export const endingShots = (ending: "A" | "B"): Shot[] =>
  ending === "A"
    ? [
        { id: "6A-1", sec: 12, say: "渡鴉沒有丟掉小芸的罐子。他在抽屜上貼了一張新標籤。", V: F6A_1 },
        { id: "6A-2", sec: 8, say: SUMMARY_SAY, V: Summary },
        { id: "6A-3", sec: 10, say: "可是，如果有一天有人算得出染料呢？下一集，我們來問：量子電腦來了，小芸的染缸還安全嗎？", V: S6A_3 },
      ]
    : [
        { id: "6B-1", sec: 12, say: "有些箱子，抄得再久，也永遠只會是箱子。", V: F6B_1 },
        { id: "6B-2", sec: 10, say: SUMMARY_SAY, V: Summary },
        { id: "6B-3", sec: 8, say: "你最近對什麼問過「為什麼」？留言告訴我，下一集一起把它釘清楚。", V: EndCard },
      ];
