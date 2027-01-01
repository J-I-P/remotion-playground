// Chapters 4 and 5: the certificate check, and the two ways around it.
import React from "react";
import { BLUE, Box, Browser, Cert, COLORS, Cross, fade, FG, GREY, Head, kf, LockIcon, Machine, ORANGE, pop, prog, Runs, Say, Show, Source, Svg, T, Tag, useChapter } from "./kit";

// The issuers a device already trusts.
const Trusted: React.FC<{ x: number; y: number; f: number; at: number; extra?: number; ask?: number }> = ({ x, y, f, at, extra, ask }) => (
  <Box x={x} y={y} w={520} h={470} r={24}>
    <T x={260} y={18} size={38} align="center" color={BLUE}>你的裝置相信誰</T>
    {["發證單位 A", "發證單位 B", "發證單位 C", ...(extra === undefined ? [] : ["壞人的章"])].map((s, i) => {
      const a = i === 3 ? extra! : at + i * 8;
      return (
        <div key={s} style={{ position: "absolute", left: 30, right: 30, top: 94 + i * 90, height: 76, borderRadius: 14, backgroundColor: i === 3 ? ORANGE : "rgba(255,255,255,0.07)", opacity: fade(f, a, a + 8), transform: i === 3 ? `scale(${pop(f, a)})` : undefined }}>
          <T x={28} y={12} size={38} color={i === 3 ? COLORS.bg : FG}>{s}</T>
          <T x={430} y={12} size={38} align="right" color={i === 3 ? COLORS.bg : ORANGE}>✓</T>
        </div>
      );
    })}
    {ask !== undefined && <T x={260} y={380} size={40} align="center" color={ORANGE} opacity={fade(f, ask, ask + 8)}>找不到這個章</T>}
  </Box>
);

const Warning: React.FC<{ x: number; y: number; s?: number; reason?: string }> = ({ x, y, s = 1, reason }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "0 0" }}>
    <Browser x={0} y={0} w={900} h={520} url="https://diary.test" hot>
      <Svg><path d="M130 160 L190 264 H70 Z" fill="none" stroke={ORANGE} strokeWidth={12} strokeLinejoin="round" /><path d="M130 198 V228 M130 246 V248" stroke={ORANGE} strokeWidth={11} strokeLinecap="round" /></Svg>
      <T x={230} y={170} size={54}>連線不是私人連線</T>
      <T x={60} y={300} size={36} color={BLUE}>{reason ?? "可能有人想偷看你的資料"}</T>
      <div style={{ position: "absolute", left: 60, top: 400, width: 330, height: 78, borderRadius: 39, backgroundColor: ORANGE, color: COLORS.bg, fontWeight: 700, fontSize: 36, lineHeight: "78px", textAlign: "center", fontFamily: "'Noto Sans TC'" }}>先離開</div>
    </Browser>
  </div>
);

export const CertScene: React.FC = () => {
  const { f, on, part, len } = useChapter("cert");
  const swapped = f >= part(5, 1);
  const forged = f < on(8);
  const verdict = forged ? on(7) : on(9);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        <Cert x={960} y={470} name="diary.test" s={1.5 * pop(f, part(1, 2) - 6)} hotName={f > on(2)} hotStamp={f > part(2, 1)} />
        <Say f={f} at={on(1)} y={380} size={76} until={part(1, 2)}>你真的是那個網站嗎？</Say>
        <T x={330} y={385} size={50} align="center" color={ORANGE} opacity={fade(f, on(2, 0.2), on(2, 0.3))}>是誰</T>
        <T x={1600} y={610} size={50} align="center" color={ORANGE} opacity={fade(f, part(2, 1), part(2, 1) + 8)}>誰擔保</T>
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Trusted x={250} y={220} f={f} at={on(3, 0.15)} />
        <div style={{ opacity: fade(f, part(3, 1), part(3, 1) + 10) }}>
          <T x={1260} y={220} size={44} align="center" color={BLUE}>發證之前先確認</T>
          <Box x={920} y={310} w={680} h={130}><T x={337} y={32} size={42} align="center">申請的人，管得到這個名字嗎？</T></Box>
          <T x={1260} y={460} size={60} align="center" color={ORANGE} opacity={fade(f, part(3, 2), part(3, 2) + 8)}>↓</T>
          <div style={{ opacity: fade(f, part(3, 2), part(3, 2) + 10) }}><Cert x={1260} y={680} name="diary.test" s={0.8} /></div>
        </div>
      </Show>
      <Show f={f} a={on(4)} b={on(6)}>
        {f < part(4, 1) && [2, 1, 0].map((i) => <Cert key={i} x={960 + i * 130 * prog(f, [on(4) + 8, on(4) + 26]) - 130} y={470 - i * 30} name="diary.test" s={1.1} opacity={i ? 0.6 : 1} />)}
        {f >= part(4, 1) && (
          <>
            <Cert x={560} y={470} name="diary.test" s={1.3} signed={prog(f, [part(4, 1) + 6, part(4, 1) + 40])} />
            <T x={1380} y={210} size={44} align="center" color={BLUE} opacity={fade(f, on(5), on(5) + 10)}>簽名裡包含</T>
            <div style={{ opacity: fade(f, on(5, 0.2), on(5, 0.28)) }}>
              <Tag x={1230} y={370} text="半成品 A" hot size={46} />
              <Tag x={swapped ? kf(f, [[part(5, 1), 1530], [part(5, 1) + 16, 1800]]) : 1530} y={370} text="半成品 B" size={46} opacity={swapped ? 1 - fade(f, part(5, 1), part(5, 1) + 16) : 1} />
              {swapped && <Tag x={1530} y={370} text="被換掉的" size={46} scale={pop(f, part(5, 1) + 12)} />}
            </div>
            <Svg><Cross x={1380} y={570} s={1.3 * pop(f, on(5, 0.75))} color={ORANGE} opacity={f >= on(5, 0.75) ? 1 : 0} /></Svg>
            <Say f={f} at={on(5, 0.75)} x={1380} y={670} size={54} hot>簽名對不起來</Say>
          </>
        )}
        {f < part(4, 1) && <Say f={f} at={on(4) + 10} y={740} size={52}>證件影印得出來</Say>}
      </Show>
      <Show f={f} a={on(6)} b={on(10)}>
        <Head x={250} y={380} r={100} face={f >= verdict ? "(；_；)" : "(¬‿¬)"} bad label="壞人" labelY={500} />
        <div style={{ opacity: forged || f > on(8) + 6 ? 1 : 0 }}><Cert x={720} y={390} name={forged ? "diary.test" : "dairy.test"} stamp={forged ? "自己印的" : "發證單位"} bad={forged} s={pop(f, forged ? on(6, 0.5) : on(8) + 6)} hotStamp={f >= on(7) && forged} hotName={f >= on(9)} /></div>
        {f >= verdict && <div style={{ opacity: fade(f, verdict, verdict + 8) }}><Warning x={1080} y={200} s={0.78} reason={forged ? "蓋章的人，不在名單上" : "名字不對：這是別的網站"} /></div>}
        {f >= (forged ? part(7, 1) : part(9, 1)) - 8 && <Runs f={f} at={forged ? part(7, 1) : part(9, 1)} x={760} y={770} n={15} label="瀏覽器擋下來" />}
      </Show>
      <Show f={f} a={on(10)} b={on(11)}>
        <T x={960} y={160} size={56} align="center">被擋下的那兩種，紀錄裡寫著</T>
        <Runs f={f} at={part(10, 2)} x={820} y={370} n={15} label="假的章，做出同一把鑰匙" />
        <Runs f={f} at={part(10, 2) + 26} x={820} y={510} n={15} label="別的名字，做出同一把鑰匙" />
        <Runs f={f} at={part(10, 2) + 56} x={820} y={650} n={0} label="密碼送出去" />
      </Show>
      <Show f={f} a={on(11)} b={on(12)}>
        {["做出鑰匙", "檢查證件", "送出密碼"].map((s, i) => {
          const gone = i === 2 && f > part(11, 1);
          return (
            <React.Fragment key={s}>
              <div style={{ opacity: gone ? 0.3 : 1 }}><Box x={170 + i * 560} y={390} w={460} h={190} hot={i === 1}><T x={227} y={50} size={60} align="center" color={i === 1 ? ORANGE : FG}>{s}</T></Box></div>
              {i < 2 && <T x={680 + i * 560} y={435} size={60} align="center" color={GREY}>→</T>}
            </React.Fragment>
          );
        })}
        <Svg><Cross x={1240} y={485} s={1.5 * pop(f, part(11, 1))} color={ORANGE} opacity={f >= part(11, 1) ? 1 : 0} /></Svg>
        <Say f={f} at={part(11, 1)} y={670} size={64} hot>切斷在這裡</Say>
      </Show>
      <Show f={f} a={on(12)} b={len}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-330 * prog(f, [on(13), on(13) + 18])}px)` }}><Warning x={510} y={190} s={1.05} /></div>
        {[["有人站在中間", on(13, 0.4)], ["網站忘了更新證件", on(13, 0.1)]].map(([s, a], i) => (
          <div key={String(s)} style={{ position: "absolute", inset: 0, opacity: fade(f, Number(a), Number(a) + 10) }}><Box x={1240} y={270 + i * 200} w={560} h={150}><T x={277} y={38} size={50} align="center">{String(s)}</T></Box></div>
        ))}
        <Say f={f} at={part(13, 1)} x={1520} y={670} size={50} hot>從你這邊，分不出來</Say>
      </Show>
    </>
  );
};

// ------------------------------------------------------------ the two gaps
const Swap: React.FC<{ word: string; hot: boolean }> = ({ word, hot }) => <>{[...word].map((c, i) => <span key={i} style={{ color: hot && (i === 1 || i === 2) ? ORANGE : FG }}>{c}</span>)}<span style={{ color: GREY }}>.test</span></>;
export const Gap: React.FC = () => {
  const { f, on, part, len } = useChapter("gap");
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(2)}>
        <Svg><LockIcon x={960} y={290} s={1.8} /></Svg>
        {["走錯門", "信錯人"].map((s, i) => <div key={s} style={{ position: "absolute", inset: 0, opacity: fade(f, part(1, 1) + i * 16, part(1, 1) + 10 + i * 16) }}><Box x={330 + i * 660} y={480} w={600} h={240} hot><T x={40} y={16} size={50} mono color={ORANGE}>{String(i + 1)}</T><T x={297} y={76} size={72} align="center">{s}</T></Box></div>)}
      </Show>
      <Show f={f} a={on(2)} b={on(4)}>
        {["diary", "dairy"].map((w, i) => {
          const a = i ? part(2, 1) + 24 : on(2);
          return <div key={w} style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 10) }}><T x={360} y={196 + i * 170} size={44} align="right" color={i ? ORANGE : BLUE}>{i ? "打成" : "想去"}</T><Box x={400} y={170 + i * 170} w={760} h={130} r={65} hot={i === 1}><T x={60} y={18} size={66} mono><Swap word={w} hot={f > part(2, 1) + 30} /></T></Box></div>;
        })}
        {f >= on(3) && <Head x={1500} y={300} r={110} face="(¬‿¬)" bad label="壞人早就買下它" labelY={430} opacity={fade(f, on(3), on(3) + 10)} />}
        {f >= part(3, 1) && <Cert x={780} y={690} name="dairy.test" s={pop(f, part(3, 1))} />}
      </Show>
      <Show f={f} a={on(4)} b={on(5)}>
        <Browser x={260} y={170} w={760} h={470} url="https://dairy.test">
          <T x={60} y={130} size={42} color={BLUE}>我的日記</T>
          <Box x={60} y={220} w={640} h={80}><T x={24} y={14} size={34} color={GREY}>請輸入密碼</T></Box>
          <div style={{ position: "absolute", left: 60, top: 340, width: 240, height: 76, borderRadius: 38, backgroundColor: ORANGE, color: COLORS.bg, fontWeight: 700, fontSize: 36, lineHeight: "76px", textAlign: "center", fontFamily: "'Noto Sans TC'" }}>登入</div>
        </Browser>
        {["章，在名單上", "名字，對得上", "警告，沒有"].map((s, i) => <T key={s} x={1120} y={220 + i * 130} size={56} opacity={fade(f, on(4) + 8 + i * 22, on(4) + 18 + i * 22)}><><span style={{ color: ORANGE }}>✓ </span>{s}</></T>)}
        {f >= part(4, 1) - 8 && <Runs f={f} at={part(4, 1)} x={760} y={770} n={15} label="順利打開" />}
      </Show>
      <Show f={f} a={on(5)} b={on(7)}>
        {["diary", "dairy"].map((w, i) => {
          const o = i ? prog(f, [on(5, 0.5), on(5, 0.7)]) : 0;
          return (
            <div key={w} style={{ position: "absolute", left: 480 + i * 620, top: 180, width: 340, height: 470 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "26px 26px 0 0", backgroundColor: "#0A1522", border: `7px solid ${i ? ORANGE : BLUE}`, boxSizing: "border-box", overflow: "hidden" }}>
                {i === 1 && <div style={{ position: "absolute", left: 90, top: 190, fontSize: 52, fontWeight: 700, color: FG, fontFamily: "'Noto Sans JP'", whiteSpace: "nowrap", opacity: o }}>(¬‿¬)</div>}
                <div style={{ position: "absolute", inset: 0, backgroundColor: COLORS.surface, transformOrigin: "0 50%", transform: `scaleX(${1 - 0.82 * o})` }}><T x={163} y={60} size={64} mono align="center" opacity={1 - o}>{w}</T></div>
              </div>
            </div>
          );
        })}
        <Say f={f} at={on(6)} y={700} size={56}>憑證說：這裡是 dairy</Say>
        <Say f={f} at={part(6, 1)} y={790} size={56} hot>憑證沒說：dairy 是好人</Say>
      </Show>
      <Show f={f} a={on(7)} b={on(10)}>
        <Trusted x={300} y={230} f={f} at={on(7) - 20} extra={f >= on(7) ? part(8, 1) : undefined} />
        {f < on(9) ? (
          <div style={{ opacity: fade(f, on(8), on(8) + 10) }}>
            <Box x={1000} y={270} w={640} h={390} fill="#0A1522">
              <T x={320} y={40} size={44} align="center" color={BLUE}>要信任這張憑證嗎？</T>
              <T x={320} y={120} size={38} align="center">來源：某個教學網頁</T>
              <div style={{ position: "absolute", left: 180, top: 240, width: 280, height: 90, borderRadius: 45, backgroundColor: ORANGE, color: COLORS.bg, fontWeight: 700, fontSize: 42, lineHeight: "90px", textAlign: "center", fontFamily: "'Noto Sans TC'", transform: `scale(${1 - 0.12 * (fade(f, part(8, 1) - 8, part(8, 1)) - fade(f, part(8, 1), part(8, 1) + 8))})` }}>信任</div>
            </Box>
          </div>
        ) : (
          <>
            <Cert x={1310} y={430} name="diary.test" stamp="壞人的章" s={1.15 * pop(f, on(9))} />
            <Say f={f} at={part(9, 1)} x={1310} y={690} size={56} hot>瀏覽器：沒問題</Say>
          </>
        )}
      </Show>
      <Show f={f} a={on(10)} b={on(11)}>
        <T x={960} y={170} size={56} align="center">電腦相信了壞人的章之後</T>
        {f >= on(10, 0.3) - 8 && <Runs f={f} at={on(10, 0.3)} x={760} y={410} n={15} label="順利打開" />}
        {f >= part(10, 1) - 8 && <Runs f={f} at={part(10, 1)} x={760} y={570} n={15} label="壞人讀到密碼" />}
      </Show>
      <Show f={f} a={on(11)} b={len}>
        {f < on(12) ? (
          <>
            <Machine x={560} y={560} w={380} label="公司或學校的電腦" face="(・ω・)" hot />
            <Head x={1320} y={430} r={120} face="(・_・)" label="管理的人" labelY={580} />
            <Say f={f} at={part(11, 1)} y={180} size={56}>方法一樣，差別是你知不知道、同不同意</Say>
          </>
        ) : (
          ["這是誰的？", "為什麼需要它？"].map((s, i) => <div key={s} style={{ position: "absolute", inset: 0, opacity: i ? fade(f, part(12, 1) + 30, part(12, 1) + 40) : fade(f, on(12, 0.3), on(12, 0.4)) }}><Box x={360} y={240 + i * 260} w={1200} h={210} hot><T x={597} y={46} size={80} align="center">{s}</T></Box></div>)
        )}
      </Show>
    </>
  );
};
