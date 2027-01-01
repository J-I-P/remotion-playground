// The night before the opener, the rules, and chapter 1: an open postcard.
import React from "react";
import { BLUE, Box, Browser, fade, FG, GREY, ISP, kf, LockIcon, Note, ORANGE, pop, Post, prog, Road, ROAD_Y, type Row, Runs, Say, Show, SITE, Source, Svg, T, useChapter, WIFI, YOU } from "./kit";

const DIARY = "今天又睡不著了。想了很多事，不知道可以跟誰說。";
export const Night: React.FC<{ typed: number; lit?: boolean }> = ({ typed, lit = false }) => (
  <>
    <Svg>
      <circle cx={330} cy={290} r={90} fill={FG} opacity={0.9} />
      <circle cx={372} cy={262} r={82} fill="#0F1C2A" />
      {[[180, 200], [520, 180], [240, 480], [1700, 200], [1610, 330], [480, 400]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 5 : 7} fill={BLUE} opacity={0.7} />)}
    </Svg>
    <Browser x={610} y={180} w={760} h={560} url={<><span style={{ color: lit ? ORANGE : FG }}>https</span>://diary.test</>} hot={lit}>
      <T x={60} y={130} size={40} color={BLUE}>我的日記</T>
      <T x={60} y={210} size={50} width={640}>{DIARY.slice(0, Math.floor(typed * DIARY.length))}</T>
    </Browser>
  </>
);

export const Cold: React.FC = () => {
  const { f, on, part, off, len } = useChapter("cold");
  return (
    <>
      <Show f={f} a={-20} b={on(3)}>
        <div style={{ opacity: fade(f, 0, 14) }}><Night typed={fade(f, part(1, 1), off(1) + 20)} lit={f > part(2, 1)} /></div>
      </Show>
      <Show f={f} a={on(3)} b={len + 1}>
        <div style={{ opacity: 1 - fade(f, len - 8, len) }}>
          <Road show={[fade(f, on(3, 0.35), on(3, 0.45)), fade(f, part(3, 1), part(3, 1) + 10), fade(f, on(3, 0.8), on(3, 0.9))]} faces={f > part(4, 1) ? ["(・﹏・)", "(¬_¬)", "(¬_¬)", "(¬_¬)"] : undefined}>
            <Post x={kf(f, [[on(3, 0.15), YOU + 90], [on(3, 0.9), SITE - 90]])} y={ROAD_Y - 36} s={0.5} locked opacity={fade(f, on(3), on(3) + 8) * (1 - fade(f, on(3, 0.9), on(3, 1)))} />
            <Say f={f} at={on(5)} y={170} size={88}>誰知道你寫了什麼？</Say>
            <Say f={f} at={part(5, 1)} y={300} size={88} hot>誰知道你去了哪裡？</Say>
          </Road>
        </div>
      </Show>
    </>
  );
};

export const Rules: React.FC = () => {
  const { f, on, part, len } = useChapter("rules");
  const blank = (at: number): Row[] => [["網站名字", "？", at], ["看哪一頁", "？", at + 4], ["密碼", "？", at + 8], ["寫的話", "？", at + 12]];
  const meet = on(4);
  return (
    <>
      <Show f={f} a={0} b={on(2)}>
        <Road>{[WIFI, ISP, SITE].map((x, i) => <Note key={x} f={f} x={x} rows={blank(part(1, 1) + i * 12)} opacity={fade(f, part(1, 1) + i * 12 - 8, part(1, 1) + i * 12)} />)}</Road>
      </Show>
      <Show f={f} a={on(2)} b={meet}>
        <Say f={f} at={on(2)} y={180} size={64}>自己架的測試環境</Say>
        {["網站", "路由器", "電信公司", "密碼和日記"].map((s, i) => {
          const a = i < 3 ? on(2) + 14 + i * 12 : part(2, 2);
          return <div key={s} style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 10) }}><Box x={250 + i * 360} y={330} w={340} h={130}><T x={167} y={30} size={44} align="center">{s}</T></Box></div>;
        })}
        {f >= on(3) - 8 && <Runs f={f} at={on(3, 0.5)} x={640} y={620} n={15} label="每種情況" />}
        <Source>沒有連到任何真實網站</Source>
      </Show>
      <Show f={f} a={meet} b={len}>
        <Road only={f < on(5) ? "wifi" : f < on(6) ? "isp" : "site"}>
          {f < on(5) && <Say f={f} at={part(4, 1)} y={220} size={68} x={960}>咖啡店、房東、家人</Say>}
          {f >= on(5) && f < on(6) && <Say f={f} at={on(5) + 10} y={220} size={68}>你家對外的網路，都經過他</Say>}
          {f >= on(6) && <Say f={f} at={on(6)} y={220} size={68}>你真正要找的人</Say>}
        </Road>
      </Show>
    </>
  );
};

const WHAT = { name: "diary.test", page: "/mood/sleepless", pass: "test-pass-0000", words: "又睡不著了" };
export const rowsAt = (a: number, step: number, locked = false): Row[] => [["名字", WHAT.name, a], ["哪一頁", locked ? "" : WHAT.page, a + step], ["密碼", locked ? "" : WHAT.pass, a + 2 * step], ["寫的話", locked ? "" : WHAT.words, a + 3 * step]];

export const Open: React.FC = () => {
  const { f, on, part, len } = useChapter("open");
  const again = on(6);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(2)}>
        {[["http", "沒有上鎖", 1, on(1)], ["https", "有上鎖", 0, part(1, 1) + 30]].map(([p, s, open, a], i) => (
          <div key={String(p)} style={{ position: "absolute", inset: 0, opacity: fade(f, Number(a), Number(a) + 10) }}>
            <Box x={330} y={220 + i * 250} w={1260} h={190} r={95} hot={i === 0}>
              <T x={190} y={48} size={64} mono>{i ? <>http<span style={{ color: ORANGE }}>s</span>://diary.test</> : "http://diary.test"}</T>
              <T x={1190} y={62} size={44} align="right" color={i ? BLUE : ORANGE}>{String(s)}</T>
            </Box>
            <Svg><LockIcon x={440} y={306 + i * 250} s={1} open={Number(open)} color={i ? BLUE : ORANGE} /></Svg>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(2)} b={on(3)}>
        <Post x={960} y={470} s={3 * pop(f, on(2))} />
        <Say f={f} at={part(2, 1)} y={770} size={56} hot>誰經過，誰都能讀</Say>
      </Show>
      <Show f={f} a={on(3)} b={again}>
        <Road faces={["(・ω・)", f > on(3, 0.3) ? "(⌐_⌐)" : "(・_・)", f > on(4) ? "(⌐_⌐)" : "(・_・)", "(・ω・)"]}>
          <Note f={f} x={WIFI} rows={rowsAt(on(3, 0.25), (part(3, 1) - on(3, 0.25)) / 2)} opacity={fade(f, on(3), on(3) + 10)} />
          <Note f={f} x={ISP} rows={rowsAt(on(4) + 14, 10)} opacity={fade(f, on(4), on(4) + 10)} />
          <Note f={f} x={SITE} rows={rowsAt(on(4, 0.9), 4)} opacity={fade(f, on(4, 0.8), on(4, 0.9))} />
          {f >= on(5) - 8 && <Runs f={f} at={on(5)} x={700} y={850} n={15} label="路上讀到密碼" />}
        </Road>
      </Show>
      <Show f={f} a={again} b={on(8)}>
        <Road faces={["(・ω・)", f > on(7) ? "(・へ・)" : "(⌐_⌐)", f > on(7) ? "(・へ・)" : "(⌐_⌐)", "(・ω・)"]}>
          {[WIFI, ISP].map((x, i) => {
            const t = [on(6, 0.75) + i * 20, part(7, 2) + i * 4, on(7) + i * 4, part(7, 1) + i * 4];
            return <Note key={x} f={f} x={x} rows={rowsAt(0, 0, true).map(([n, v], k) => [n, v, t[k]] as Row)} opacity={fade(f, again, again + 10)} />;
          })}
          <Note f={f} x={SITE} rows={rowsAt(on(7), 12)} opacity={fade(f, again, again + 10)} />
        </Road>
      </Show>
      <Show f={f} a={on(8)} b={on(9)}>
        <T x={960} y={170} size={56} align="center">用了 https，路上找得到嗎？</T>
        {["密碼", "你寫的話", "看了哪一頁"].map((s, i) => <Runs key={s} f={f} at={on(8) + 16 + i * 22} x={700} y={370 + i * 140} n={0} label={s} every={2} />)}
        <Source>空心是沒找到</Source>
      </Show>
      <Show f={f} a={on(9)} b={len}>
        <Svg><LockIcon x={960} y={250} s={2 * pop(f, on(9))} color={f > part(9, 1) ? GREY : ORANGE} /></Svg>
        {[["你是和誰", "一起上了鎖？", on(10)], ["鎖起來之後，", "還剩下什麼？", part(10, 1)]].map(([a, b, s], i) => (
          <div key={i} style={{ position: "absolute", inset: 0, opacity: 0.25 + 0.75 * fade(f, Number(s), Number(s) + 10), transform: `translateY(${30 * (1 - prog(f, [part(9, 1), part(9, 1) + 14]))}px)` }}>
            <div style={{ opacity: fade(f, part(9, 1), part(9, 1) + 12) }}>
              <Box x={250 + i * 740} y={450} w={680} h={330} hot={f >= Number(s)}>
                <T x={40} y={22} size={64} mono color={ORANGE}>{String(i + 1)}</T>
                <T x={340} y={90} size={60} align="center">{String(a)}</T>
                <T x={340} y={180} size={60} align="center">{String(b)}</T>
              </Box>
            </div>
          </div>
        ))}
      </Show>
    </>
  );
};
