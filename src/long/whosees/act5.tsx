// Chapter 8, the website's side; chapter 9, the table; and the end.
import React from "react";
import { Logo } from "../../brand/Logo";
import { MonoLabel } from "../../shorts/parts";
import { Night, rowsAt } from "./act1";
import { BLUE, Box, COLORS, fade, FG, GREY, ISP, KeyIcon, kf, LockIcon, Machine, Note, ORANGE, pop, Post, prog, Road, Runs, Say, Show, SITE, Source, Svg, T, Tag, useChapter, WIFI } from "./kit";

const ADDR = "203.0.113.7"; // an address set aside for examples
const Phone: React.FC<{ x: number; y: number; face: string; mark?: string }> = ({ x, y, face, mark }) => (
  <>
    <Box x={x - 65} y={y - 120} w={130} h={230} r={24} hot><T x={62} y={80} size={30} align="center">{face}</T></Box>
    {mark && <Tag x={x + 130} y={y - 70} text={mark} size={28} mono hot />}
  </>
);
const House: React.FC<{ laptop: string; phone: string; marks?: boolean; children?: React.ReactNode; out?: number; site?: string }> = ({ laptop, phone, marks, children, out = 1, site = "(・ω・)" }) => (
  <div style={{ position: "absolute", inset: 0, transform: "translate(70px, -45px)" }}>
    <Svg>
      <path d="M110 360 L420 200 L730 360 V850 H110 Z" fill="rgba(157,176,196,0.08)" stroke={GREY} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M520 440 H640 M520 720 H640 M640 440 V720 M640 580 H${640 + 740 * out}`} stroke="rgba(255,255,255,0.22)" strokeWidth={12} strokeLinecap="round" fill="none" />
    </Svg>
    <Machine x={330} y={500} w={230} face={laptop} hot />
    <T x={330} y={516} size={30} align="center">筆電</T>
    <Phone x={330} y={690} face={phone} />
    <T x={200} y={680} size={30} align="center">手機</T>
    {marks && <><Tag x={540} y={370} text="A" mono size={34} /><Tag x={460} y={640} text="B" mono size={34} /></>}
    <Box x={580} y={530} w={120} h={100} hot><T x={57} y={26} size={30} align="center">路由器</T></Box>
    <Machine x={1560} y={620} w={320} label="網站" face={site} />
    {children}
  </div>
);

export const SiteScene: React.FC = () => {
  const { f, on, off, part, len } = useChapter("site");
  const wrong = Math.min(5, Math.max(0, Math.floor((f - on(6, 0.15)) / 9)));
  const blocked = f >= part(6, 1);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        <Road faces={["(・ω・)", "(・へ・)", "(・へ・)", f > on(2) ? "(・ω・)" : "(・o・)"]}>
          {[WIFI, ISP].map((x) => <Note key={x} f={f} x={x} rows={rowsAt(0, 0, true)} />)}
          <Note f={f} x={SITE} rows={rowsAt(on(2), 16)} opacity={fade(f, on(1), on(1) + 10)} />
        </Road>
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Machine x={960} y={600} w={440} label="網站" face="(・_・)？" />
        <Say f={f} at={part(3, 1)} y={160} size={100} hot>你是誰？</Say>
      </Show>
      <Show f={f} a={on(4)} b={on(8)}>
        <House laptop={f > on(7) ? "(；_；)" : "(・ω・)"} phone={blocked ? "(＞_＜)" : "(・ω・)"} out={fade(f, on(5) - 10, on(5) + 10)} site={blocked ? "(・へ・)" : "(・ω・)"}>
          <div style={{ opacity: fade(f, part(4, 1), part(4, 1) + 10) }}><Tag x={560} y={395} text="192.168.1.23" mono size={26} /><Tag x={535} y={765} text="192.168.1.24" mono size={26} /></div>
          {f >= part(5, 1) && <Tag x={kf(f, [[part(5, 1), 720], [off(5), 1080]])} y={520} text={ADDR} mono hot size={44} />}
          {f >= on(5) && f < on(6) && <T x={1080} y={200} size={54} align="center" opacity={fade(f, part(5, 1) + 20, part(5, 1) + 30)}>兩台，變成同一個地址</T>}
          {f >= on(6) && f < on(7) && <T x={1080} y={200} size={54} align="center">{blocked ? "擋掉這個地址" : `密碼錯誤 ${wrong} 次`}</T>}
          {blocked && <Svg><path d="M1290 480 V700" stroke={ORANGE} strokeWidth={26} strokeLinecap="round" strokeDasharray="220" strokeDashoffset={220 * (1 - prog(f, [part(6, 1), part(6, 1) + 12]))} /></Svg>}
          {f >= on(7) && <Say f={f} at={on(7)} x={1180} y={200} size={60} hot>筆電什麼都沒做</Say>}
          {f >= on(7, 0.45) - 8 && <div style={{ position: "absolute", inset: 0, transform: "translateX(170px) scale(0.86)", transformOrigin: "960px 800px" }}><Runs f={f} at={on(7, 0.45)} x={760} y={830} n={15} label="筆電被擋" /></div>}
        </House>
      </Show>
      <Show f={f} a={on(8)} b={on(11)}>
        <House laptop="(・∀・)" phone={f > on(10) ? "(¬‿¬)" : f > on(9) ? "(＞_＜)" : "(・ω・)"} marks={f >= part(8, 1)}>
          <T x={1100} y={200} size={56} align="center" opacity={fade(f, part(8, 1), part(8, 1) + 10) * (1 - fade(f, on(9) - 8, on(9)))}><>記號（<span style={{ color: ORANGE }}>cookie</span>）</></T>
          {f >= on(9) && f < on(10) && <><Say f={f} at={on(9)} x={1100} y={200} size={56}>只擋記號 B</Say><Tag x={1120} y={520} text="A 可以進" size={40} hot /><Tag x={1120} y={650} text="B 擋下" size={40} /></>}
          {f >= part(9, 1) - 8 && f < on(10) && <div style={{ position: "absolute", inset: 0, transform: "translateX(170px) scale(0.86)", transformOrigin: "960px 800px" }}><Runs f={f} at={part(9, 1)} x={760} y={830} n={0} label="筆電被擋" /></div>}
          {f >= on(10) && <><Svg><path d="M424 640 H498" stroke={COLORS.bg} strokeWidth={60} opacity={fade(f, on(10, 0.3), on(10, 0.4))} /></Svg>{f > part(10, 1) && <Tag x={460} y={640} text="C" mono size={34} hot scale={pop(f, part(10, 1))} />}<Say f={f} at={part(10, 1)} x={1120} y={200} size={56} hot>你好，新朋友？</Say></>}
        </House>
      </Show>
      <Show f={f} a={on(11)} b={len}>
        {[["擋地址", "會誤傷", on(11)], ["擋記號", "躲得掉", on(11, 0.25)], ["多收集資料", "更沒有隱私", part(11, 1)]].map(([a, b, s], i) => (
          <div key={String(a)} style={{ position: "absolute", inset: 0, opacity: fade(f, Number(s), Number(s) + 10) }}>
            <Box x={180 + i * 530} y={260} w={500} h={360} hot={i === 2}><T x={247} y={60} size={58} align="center">{String(a)}</T><T x={247} y={150} size={44} align="center" color={GREY}>代價</T><T x={247} y={220} size={58} align="center" color={ORANGE}>{String(b)}</T></Box>
          </div>
        ))}
        <Say f={f} at={on(12)} y={700} size={60}>沒有標準答案</Say>
      </Show>
    </>
  );
};

const YES = "看得到";
const NO = "看不到";
export const Sum: React.FC = () => {
  const { f, on, part, len } = useChapter("sum");
  const rows: [string, [string, string, string], number][] = [
    ["寫的話、密碼、哪一頁", [NO, NO, YES], on(2)],
    ["網站的名字", [YES, YES, YES], on(3)],
    ["時間、傳了多少", [YES, YES, YES], on(4)],
    ["家裡的哪一台", [YES, NO, "分不清"], on(5)],
  ];
  const DO: [string, string, number][] = [["整頁的憑證警告", "先停下來", part(6, 1)], ["重要的網站", "用書籤打開", on(7)], ["來路不明的憑證", "不要安裝", on(8)], ["瀏覽器的安全 DNS", "打開，藏住一半", on(9)]];
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(6)}>
        {["Wi-Fi 的主人", "電信公司", "網站"].map((s, i) => <T key={s} x={920 + i * 350} y={150} size={42} align="center" color={BLUE} opacity={fade(f, on(1) + i * 8, on(1) + 10 + i * 8)}>{s}</T>)}
        {rows.map(([name, cells, at], r) => (
          <div key={name} style={{ position: "absolute", left: 180, top: 230 + r * 152, width: 1620, height: 134, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.05)" }}>
            <T x={40} y={36} size={44} opacity={0.35 + 0.65 * fade(f, at, at + 8)}>{name}</T>
            {cells.map((c, i) => (
              <div key={i} style={{ position: "absolute", left: 580 + i * 350, top: 20, width: 320, height: 94, borderRadius: 16, backgroundColor: c === YES ? ORANGE : "rgba(255,255,255,0.07)", opacity: fade(f, at + 10 + i * 12, at + 18 + i * 12), textAlign: "center", lineHeight: "94px", fontFamily: "'Noto Sans TC'", fontWeight: 700, fontSize: 42, color: c === YES ? COLORS.bg : FG }}>{c}</div>
            ))}
          </div>
        ))}
        <Source>最後一列只看地址。網站還能用 cookie 分辨</Source>
      </Show>
      <Show f={f} a={on(6)} b={len}>
        <T x={960} y={145} size={56} align="center">你可以做的</T>
        {DO.map(([a, b, s], i) => (
          <div key={a} style={{ position: "absolute", inset: 0, opacity: fade(f, s, s + 10), transform: `translateX(${40 * (1 - prog(f, [s, s + 12]))}px)` }}>
            <Box x={280} y={250 + i * 152} w={1360} h={132}><T x={44} y={28} size={56} mono color={ORANGE}>{String(i + 1)}</T><T x={130} y={34} size={46}>{a}</T><T x={1310} y={34} size={46} align="right" color={ORANGE}>{b}</T></Box>
          </div>
        ))}
      </Show>
    </>
  );
};

export const End: React.FC = () => {
  const { f, on, part, len } = useChapter("end");
  return (
    <>
      <Show f={f} a={0} b={on(3)}>
        {f < on(2) ? <Night typed={1} /> : (
          <Road faces={["(・ω・)", "(⌐_⌐)", "(⌐_⌐)", "(・ω・)"]}>
            {[WIFI, ISP].map((x, i) => <Note key={x} f={f} x={x} rows={[["哪一頁", "", 0], ["寫的話", "", 0], ["時間", "03:12", part(2, 1) + i * 6], ["名字", "diary.test", part(2, 1) + 16 + i * 6]]} />)}
            <Post x={SITE} y={360} locked s={0.9} />
          </Road>
        )}
        {f < on(2) && f > part(1, 1) && <Svg><LockIcon x={1250} y={610} s={1.5 * pop(f, part(1, 1))} /></Svg>}
      </Show>
      <Show f={f} a={on(3)} b={on(5)}>
        {f < on(4) ? (
          <>
            <Say f={f} at={on(3)} y={280} size={92}>鎖住的，是你說了什麼</Say>
            <Say f={f} at={part(3, 1)} y={460} size={92} hot>不是你去了哪裡</Say>
          </>
        ) : (
          <>
            <Svg><KeyIcon x={960} y={300} s={2.2} /></Svg>
            <Say f={f} at={part(4, 1)} y={480} size={92} hot>先確定另一頭是誰</Say>
          </>
        )}
      </Show>
      <Show f={f} a={on(5)} b={on(6)}>
        <T x={960} y={160} size={56} align="center">這次的條件</T>
        {["自己架的小網站", "只有一個表單", "每種情況 15 次"].map((s, i) => <div key={s} style={{ position: "absolute", inset: 0, opacity: fade(f, on(5) + 10 + i * 14, on(5) + 20 + i * 14) }}><Box x={180 + i * 530} y={320} w={500} h={170}><T x={247} y={48} size={48} align="center">{s}</T></Box></div>)}
        <Say f={f} at={part(5, 1)} y={600} size={64} hot>看方向，不要照搬比例</Say>
      </Show>
      <Show f={f} a={on(6)} b={on(7)}>
        <Box x={360} y={210} w={1200} h={520} r={26} fill="#0A1522">
          <T x={50} y={36} size={34} color={BLUE}>說明欄</T>
          {[["實驗程式", "run_experiment.py"], ["完整數字", "result.json"], ["條件和限制", "README.md"]].map(([a, b], i) => (
            <div key={a} style={{ position: "absolute", inset: 0, opacity: fade(f, on(6) + 14 + i * 12, on(6) + 24 + i * 12) }}>
              <T x={50} y={120 + i * 118} size={48}>{a}</T>
              <T x={1140} y={126 + i * 118} size={40} mono align="right" color={ORANGE}>{b}</T>
            </div>
          ))}
        </Box>
      </Show>
      <Show f={f} a={on(7)} b={len + 1}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}><Logo variant="stacked" height={210} /></div>
        <T x={960} y={460} size={100} align="center"><>只藏住內容，<span style={{ color: ORANGE }}>算有隱私嗎？</span></></T>
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", opacity: fade(f, on(8), on(8) + 14) }}>
          <MonoLabel size={30}>Ask why. Pin it down. Build it.</MonoLabel>
          <T x={960} y={56} size={46} align="center">歡迎留言，說說你的想法</T>
        </div>
      </Show>
    </>
  );
};
