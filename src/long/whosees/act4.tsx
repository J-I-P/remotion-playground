// Chapters 6 and 7: what still shows when the lock is good. Names, then sizes.
import React from "react";
import { rowsAt } from "./act1";
import { BLUE, Box, COLORS, fade, FG, GREY, Head, ISP, kf, LockIcon, Note, ORANGE, pop, Post, prog, Road, ROAD_Y, Runs, Say, Show, SITE, Source, Svg, T, Tag, useChapter, WIFI, YOU } from "./kit";
import { ECH_SHARE, GUESS, PAGES, percent } from "./measured";

// The two places where the name can leak, each with a switch.
const Leak: React.FC<{ f: number; at: number; i: number; name: string; hidden: boolean; says: string }> = ({ f, at, i, name, hidden, says }) => (
  <div style={{ position: "absolute", inset: 0, opacity: fade(f, at, at + 10) }}>
    <Box x={260 + i * 720} y={170} w={680} h={390} hot={!hidden}>
      <T x={340} y={22} size={46} align="center" color={BLUE}>{name}</T>
      <div style={{ position: "absolute", left: 60, right: 60, top: 120, height: 120, borderRadius: 18, backgroundColor: hidden ? COLORS.bg2 : FG }} />
      <T x={340} y={148} size={42} mono={!hidden} align="center" color={hidden ? GREY : COLORS.bg}>{says}</T>
      <div style={{ position: "absolute", left: 250, top: 286, width: 180, height: 70, borderRadius: 35, backgroundColor: hidden ? ORANGE : "rgba(255,255,255,0.15)" }}><div style={{ position: "absolute", left: hidden ? 116 : 8, top: 7, width: 56, height: 56, borderRadius: 28, backgroundColor: FG }} /></div>
      <T x={450} y={294} size={36} color={hidden ? ORANGE : BLUE}>{hidden ? "藏起來" : "沒藏"}</T>
    </Box>
  </div>
);

export const Left: React.FC = () => {
  const { f, on, part, len } = useChapter("left");
  const [ask, hello] = [on(3), on(4)];
  const tries = f < on(9) ? 8 : f < on(10) ? 9 : 10;
  return (
    <>
      <Show f={f} a={on(1) - 4} b={ask}>
        <Road>
          <Say f={f} at={part(1, 1)} y={170} size={60} until={on(2)}>對方是真的，鎖也是好的</Say>
          {f < on(2) && <Post x={kf(f, [[part(1, 1), YOU + 140], [on(2), SITE - 150]])} y={ROAD_Y - 60} locked s={0.6} opacity={fade(f, part(1, 1), part(1, 1) + 8)} />}
          <Say f={f} at={on(2)} y={150} size={60}>網站的名字</Say>
          <Say f={f} at={part(2, 1)} y={250} size={92} hot>露出兩次</Say>
        </Road>
      </Show>
      <Show f={f} a={ask} b={on(6)}>
        <Road faces={["(・o・)", f > part(3, 1) + 30 ? "(⌐_⌐)" : "(・_・)", f > part(3, 2) ? "(⌐_⌐)" : "(・_・)", "(・ω・)"]}>
          <T x={960} y={140} size={46} align="center" color={BLUE}>{f < hello ? "第一次：查地址" : "第二次：打招呼的第一封信"}</T>
          {f < hello ? (
            <Tag x={kf(f, [[part(3, 1), YOU + 300], [part(3, 2), ISP - 40]])} y={ROAD_Y - 330} text="diary.test 在哪裡？" size={50} hot opacity={fade(f, part(3, 1), part(3, 1) + 8)} />
          ) : (
            <>
              <Post x={kf(f, [[hello + 10, YOU + 200], [part(4, 2), ISP + 120]])} y={ROAD_Y - 350} text="你好" out={f > part(4, 2) ? "給 diary.test" : undefined} s={1.1} />
              <div style={{ opacity: fade(f, part(4, 1), part(4, 1) + 10) }}>
                {["news.test", "diary.test", "shop.test"].map((n, i) => <Tag key={n} x={SITE} y={270 + i * 82} text={n} mono size={32} hot={i === 1 && f > part(4, 2)} />)}
              </div>
              <Say f={f} at={on(5)} y={800} size={56} hot>鑰匙還沒做好，名字寫在外面</Say>
            </>
          )}
        </Road>
      </Show>
      <Show f={f} a={on(6)} b={on(7)}>
        <Road faces={["(・ω・)", "(⌐_⌐)", "(⌐_⌐)", "(・ω・)"]}>
          {[WIFI, ISP].map((x, i) => <Note key={x} f={f} x={x} rows={[...rowsAt(on(6) + i * 6, 4, true).slice(1), ["名字", "diary.test", part(6, 1) + i * 8]]} />)}
          <T x={SITE} y={250} size={64} align="center" color={ORANGE} opacity={fade(f, part(6, 1) + 20, part(6, 1) + 30)}>凌晨 3 點</T>
        </Road>
      </Show>
      <Show f={f} a={on(7)} b={on(11)}>
        <Leak f={f} at={on(7) + 8} i={0} name="查地址" hidden={tries !== 9 && f >= on(8)} says={tries !== 9 && f >= on(8) ? "上鎖了" : "diary.test?"} />
        <Leak f={f} at={on(7) + 18} i={1} name="第一封信" hidden={tries !== 8} says={tries !== 8 ? "藏起來了" : "diary.test"} />
        {[[8, 15], [9, 15], [10, 0]].map(([n, r]) => tries === n && f >= part(n, 1) - 8 && <Runs key={n} f={f} at={part(n, 1)} x={740} y={690} n={r} label="路上看到名字" />)}
        <Source>用自己寫的小程式測，不是瀏覽器</Source>
      </Show>
      <Show f={f} a={on(11)} b={on(12)}>
        <Post x={700} y={480} s={2.2} locked />
        <T x={700} y={205} size={60} mono align="center"><>給 <span style={{ color: ORANGE }}>{f > on(11, 0.4) ? "public.test" : "diary.test"}</span></></T>
        <div style={{ opacity: fade(f, on(11, 0.3), on(11, 0.4)) }}>{["news.test", "diary.test", "shop.test", "photo.test"].map((n, i) => <Tag key={n} x={1400} y={250 + i * 100} text={n} mono size={40} />)}<T x={1400} y={620} size={38} align="center" color={BLUE}>都用同一個名字</T></div>
        <Say f={f} at={part(11, 1)} y={760} size={64} hot>ECH：把名字也鎖進去</Say>
      </Show>
      <Show f={f} a={on(12)} b={on(13)}>
        <Svg>{Array.from({ length: 1000 }, (_, i) => <circle key={i} cx={330 + (i % 50) * 25.6} cy={190 + Math.floor(i / 50) * 25.6} r={9} fill={(i * 617) % 1000 < ECH_SHARE * 10 && f >= part(12, 2) ? ORANGE : "rgba(157,176,196,0.28)"} opacity={fade(f, on(12), on(12) + 14)} />)}</Svg>
        <Say f={f} at={part(12, 2)} y={740} size={72} hot>約 15.6% 有開</Say>
        <Source>2025 年 7 月，IFIP Networking 2026 論文。一個點代表千分之一</Source>
      </Show>
      <Show f={f} a={on(13)} b={on(15)}>
        {f < on(14) ? (
          <>
            <T x={960} y={150} size={56} align="center">誰知道你在查什麼？</T>
            <Head x={520} y={440} r={110} face={f > part(13, 2) ? "(・へ・)" : "(⌐_⌐)"} label="路上的人" labelY={580} opacity={1 - 0.6 * fade(f, part(13, 1), part(13, 1) + 12)} />
            <Head x={1400} y={440} r={110} face={f > part(13, 2) ? "(⌐_⌐)" : "(・_・)"} label="幫你查地址的公司" labelY={580} hot={f > part(13, 2)} />
          </>
        ) : (
          <>
            <T x={960} y={150} size={56} align="center">用了 VPN，誰知道你去哪裡？</T>
            <Head x={520} y={440} r={110} face={f > part(14, 1) ? "(・へ・)" : "(⌐_⌐)"} label="Wi-Fi 的主人" labelY={580} opacity={1 - 0.6 * fade(f, on(14, 0.3), on(14, 0.4))} />
            <Head x={1400} y={440} r={110} face={f > part(14, 1) ? "(⌐_⌐)" : "(・_・)"} label="VPN 公司" labelY={580} hot={f > part(14, 1)} />
            <Source>這次沒有測 VPN</Source>
          </>
        )}
        <Svg><path d="M700 440 H1210 M1180 410 L1214 440 L1180 470" fill="none" stroke={ORANGE} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={fade(f, f < on(14) ? part(13, 2) : part(14, 1), (f < on(14) ? part(13, 2) : part(14, 1)) + 10)} /></Svg>
        <Tag x={f < on(14) ? kf(f, [[part(13, 2), 520], [part(13, 2) + 30, 1400]]) : kf(f, [[part(14, 1), 520], [part(14, 1) + 30, 1400]])} y={290} text="diary.test" mono hot size={42} />
      </Show>
      <Show f={f} a={on(15)} b={len}>
        <Post x={480} y={430} s={1.8} locked />
        <T x={480} y={220} size={48} mono align="center" color={ORANGE}>198.51.100.10</T>
        {[["很多網站住在一起", ["？", "？", "？", "？"], 270], ["只住著一個網站", ["diary.test"], 560]].map(([t, list, y], i) => (
          <div key={String(t)} style={{ position: "absolute", inset: 0, opacity: fade(f, on(15, 0.1) + (i ? part(15, 1) - on(15, 0.1) : 0), on(15, 0.1) + 10 + (i ? part(15, 1) - on(15, 0.1) : 0)) }}>
            <Box x={900} y={Number(y) - 70} w={820} h={240} hot={i === 1}><T x={410} y={20} size={42} align="center" color={i ? ORANGE : BLUE}>{String(t)}</T></Box>
            {(list as string[]).map((s, k) => <Tag key={k} x={i ? 1310 : 1040 + k * 180} y={Number(y) + 75} text={s} mono={i === 1} size={44} hot={i === 1} />)}
          </div>
        ))}
      </Show>
    </>
  );
};

// ------------------------------------------------------------ guess the page
const MAX = Math.max(...PAGES);
const SEEN = PAGES[3] + 1000; // one opened page, seen from outside
export const Size: React.FC = () => {
  const { f, on, part, len } = useChapter("size");
  const padded = prog(f, [on(9, 0.25), on(9, 0.4)]);
  const SCORES: [string, number, number, number][] = [["10 頁", GUESS.right.ten, 10, part(7, 0)], ["100 頁", GUESS.right.hundred, 1, part(7, 1)], ["1000 頁", GUESS.right.thousand, 0.1, part(7, 2)]];
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(2)}>
        {[0.7, 1.1, 1.7].map((s, i) => {
          const sink = 50 * s * prog(f, [part(1, 1) + i * 8, part(1, 1) + 20 + i * 8]);
          return (
            <React.Fragment key={s}>
              <Post x={430 + i * 530} y={620 - 80 * s + sink} s={s} locked />
              <Svg><path d={`M${280 + i * 530} ${630 + sink} H${580 + i * 530}`} stroke={BLUE} strokeWidth={14} strokeLinecap="round" /><path d={`M${430 + i * 530} ${630 + sink} V790`} stroke={GREY} strokeWidth={12} /></Svg>
            </React.Fragment>
          );
        })}
        <Say f={f} at={part(1, 1)} y={180} size={68}>鎖得住內容，藏不住重量</Say>
      </Show>
      <Show f={f} a={on(2)} b={on(5)}>
        <T x={960} y={150} size={50} align="center" color={BLUE}>{f < on(4) ? "10 個頁面，各有多大？" : "只知道傳了這麼多，是哪一頁？"}</T>
        {PAGES.map((b, i) => {
          const h = (430 * b) / MAX;
          const close = f > part(4, 1) && Math.abs(b - SEEN) < 2600;
          return (
            <div key={i} style={{ position: "absolute", inset: 0, opacity: fade(f, on(2) + 8 + i * 4, on(2) + 8 + i * 4 + 8) }}>
              <div style={{ position: "absolute", left: 300 + i * 136, top: 740 - h, width: 100, height: h, borderRadius: "10px 10px 0 0", backgroundColor: close ? ORANGE : BLUE }} />
              <T x={350 + i * 136} y={752} size={32} align="center">{`第 ${i + 1} 頁`}</T>
              <T x={350 + i * 136} y={740 - h - 48} size={28} mono align="center" color={close ? ORANGE : BLUE} opacity={fade(f, on(3, 0.4) + i * 3, on(3, 0.4) + i * 3 + 6)}>{`${Math.round(b / 1000)} KB`}</T>
            </div>
          );
        })}
        {f >= on(4) && <Svg><path d={`M280 ${740 - (430 * SEEN) / MAX} H${280 + 1380 * prog(f, [on(4), part(4, 1)])}`} stroke={ORANGE} strokeWidth={6} strokeDasharray="18 14" /></Svg>}
        <Source>每頁大小隨機產生，取整數</Source>
      </Show>
      <Show f={f} a={on(5)} b={on(7)}>
        {f < on(6) ? (
          <>
            <T x={960} y={170} size={54} align="center">猜 300 次</T>
            <T x={960} y={250} size={250} mono align="center" color={ORANGE}>{String(Math.round(GUESS.right.ten * prog(f, [on(5) + 10, on(5, 0.5)])))}</T>
            <T x={960} y={600} size={60} align="center" opacity={fade(f, on(5, 0.4), on(5, 0.5))}>{`猜對 ${percent(GUESS.right.ten)}%，亂猜是 10%`}</T>
            <Say f={f} at={part(5, 1)} y={730} size={54} hot>內容一個字都沒有解開</Say>
          </>
        ) : (
          <>
            <T x={960} y={170} size={54} align="center">同一頁，每次大小都不太一樣</T>
            {[0.3, 0.9, 0.1, 0.6, 0.45].map((r, i) => (
              <div key={i} style={{ position: "absolute", inset: 0, opacity: fade(f, on(6) + 8 + i * 9, on(6) + 16 + i * 9) }}>
                <div style={{ position: "absolute", left: 460, top: 300 + i * 96, width: 700, height: 66, borderRadius: 12, backgroundColor: BLUE }} />
                <div style={{ position: "absolute", left: 1166, top: 300 + i * 96, width: 190 * r, height: 66, borderRadius: 12, backgroundColor: ORANGE }} />
                <T x={430} y={308 + i * 96} size={36} align="right">{`第 ${i + 1} 次`}</T>
              </div>
            ))}
            <Source>每次隨機多 0 到 2,000 個位元組。圖上放大了</Source>
          </>
        )}
      </Show>
      <Show f={f} a={on(7)} b={on(9)}>
        <T x={960} y={150} size={54} align="center">猜對的比例</T>
        {SCORES.map(([name, right, blind, at], i) => {
          const p = percent(right);
          const y = 270 + i * 170;
          return (
            <div key={name} style={{ position: "absolute", inset: 0, opacity: fade(f, at, at + 8) }}>
              <T x={450} y={y + 18} size={48} align="right">{name}</T>
              <div style={{ position: "absolute", left: 500, top: y, width: 1000 * (p / 100) * prog(f, [at, at + 24]), height: 76, borderRadius: 12, backgroundColor: ORANGE }} />
              <T x={524 + 10 * p} y={y - 2} size={56} mono color={ORANGE}>{`${p}%`}</T>
              <div style={{ opacity: fade(f, on(8), on(8) + 10) }}>
                <div style={{ position: "absolute", left: 500, top: y + 84, width: Math.max(4, 10 * blind), height: 22, borderRadius: 5, backgroundColor: BLUE }} />
                <T x={520 + 10 * blind} y={y + 76} size={28} color={BLUE}>{`亂猜 ${blind}%`}</T>
              </div>
            </div>
          );
        })}
        <Source>自己架的網站，每種各猜 300 次</Source>
      </Show>
      <Show f={f} a={on(9)} b={on(11)}>
        {PAGES.map((b, i) => {
          const h = (400 * b) / MAX;
          const small = i === 4 && f > on(10);
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: 300 + i * 136, top: 820 - h - (400 - h) * padded, width: 100, height: (400 - h) * padded, borderRadius: "10px 10px 0 0", boxSizing: "border-box", border: `4px dashed ${small ? ORANGE : GREY}`, opacity: padded > 0 ? 1 : 0 }} />
              <div style={{ position: "absolute", left: 300 + i * 136, top: 820 - h, width: 100, height: h, borderRadius: padded > 0 ? 0 : "10px 10px 0 0", backgroundColor: small ? ORANGE : BLUE }} />
            </React.Fragment>
          );
        })}
        <Say f={f} at={on(9, 0.1)} y={150} size={56} until={part(9, 1)}>每一頁都補到一樣大</Say>
        {f < on(10) && f >= part(9, 1) && <T x={960} y={140} size={60} align="center" opacity={fade(f, part(9, 1), part(9, 1) + 10)}><>猜對 {percent(GUESS.right.ten)}% → <span style={{ color: ORANGE }}>{percent(GUESS.right.padded)}%</span>，和亂猜差不多</></T>}
        <Say f={f} at={on(10)} y={140} size={56} hot>虛線的部分，都是白傳的</Say>
      </Show>
      <Show f={f} a={on(11)} b={len}>
        <Svg><LockIcon x={960} y={300} s={2.2} color={GREY} /></Svg>
        <Say f={f} at={part(11, 1)} y={500} size={76}>看不到內容</Say>
        <Say f={f} at={part(11, 2)} y={630} size={76} hot>不代表什麼都不知道</Say>
      </Show>
    </>
  );
};
