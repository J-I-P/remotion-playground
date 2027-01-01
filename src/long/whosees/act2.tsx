// Chapters 2 and 3: two sides make one key, and then somebody stands between them.
import React from "react";
import { BLUE, Box, fade, FG, GREY, Head, KeyIcon, kf, Lane, LockIcon, Machine, ORANGE, pop, Post, prog, Runs, Say, Secret, Show, Source, Svg, T, Tag, useChapter } from "./kit";
import { ONE_WAY } from "./measured";

const L = 300;
const M = 960;
const R = 1620;
const Y = 640;
const Two: React.FC<{ faces?: [string, string]; children?: React.ReactNode; names?: [string, string] }> = ({ faces = ["(・ω・)", "(・ω・)"], names = ["你", "網站"], children }) => (
  <>
    <Lane y={Y} x1={L + 170} x2={R - 170} />
    <Machine x={L} y={Y} label={names[0]} face={faces[0]} hot />
    <Machine x={R} y={Y} label={names[1]} face={faces[1]} />
    {children}
  </>
);
const comma = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",");

export const Key: React.FC = () => {
  const { f, on, off, part, len } = useChapter("key");
  const swap = prog(f, [part(4, 1) - 30, off(4)]);
  const seq = [1, 2, 4, 8, 16];
  const tries = Math.round(ONE_WAY.times * prog(f, [part(12, 1), off(12)]));
  const slope = "M330 330 Q960 330 1590 760";
  const roll = prog(f, [part(8, 1), part(8, 1) + 26]);
  const climb = f > part(8, 1) + 44 ? 0.16 * Math.abs(Math.sin((f - part(8, 1) - 44) / 9)) : 0;
  const u = roll - climb;
  const ball = [(1 - u) ** 2 * 330 + 2 * u * (1 - u) * 960 + u * u * 1590, (1 - u) ** 2 * 330 + 2 * u * (1 - u) * 330 + u * u * 760];
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(4)}>
        <Two>
          <Svg>
            <LockIcon x={M} y={470} s={1.3} color={BLUE} open={f < part(1, 1) ? 1 : 0} />
            {f >= part(1, 1) && f < on(2) && [L, R].map((x) => <KeyIcon key={x} x={x} y={370} s={pop(f, part(1, 1))} />)}
            {f >= part(2, 1) && f < on(3) && <KeyIcon x={kf(f, [[part(2, 1), L + 200], [on(2, 0.95), R - 220]])} y={560} />}
            {f >= on(2, 0.75) && f < on(3) && <KeyIcon x={M + 130} y={790} s={0.8 * pop(f, on(2, 0.75))} />}
          </Svg>
          {f >= part(2, 1) - 10 && f < on(3) && <Head x={M} y={800} r={56} face={f > on(2, 0.75) ? "(¬‿¬)" : "(¬_¬)"} opacity={fade(f, part(2, 1) - 10, part(2, 1))} />}
          <Say f={f} at={on(3)} y={180} size={84}>鑰匙不寄</Say>
          {f >= part(3, 1) && [L, R].map((x, i) => <Secret key={x} x={x} y={360} scale={pop(f, part(3, 1) + i * 8)} />)}
        </Two>
      </Show>
      <Show f={f} a={on(4)} b={on(8)}>
        <Two faces={[f > part(5, 1) ? "(・∀・)" : "(・ω・)", f > part(5, 1) ? "(・∀・)" : "(・ω・)"]}>
          {[L, R].map((x) => <Secret key={x} x={x} y={360} />)}
          {f < part(5, 1) + 20 && (
            <>
              <Tag x={L + 270 + (R - L - 540) * swap} y={520} text="半成品 A" hot opacity={fade(f, on(4, 0.15), on(4, 0.25)) * (1 - fade(f, part(5, 1) + 8, part(5, 1) + 18))} />
              <Tag x={R - 270 - (R - L - 540) * swap} y={600} text="半成品 B" opacity={fade(f, on(4, 0.15), on(4, 0.25)) * (1 - fade(f, part(5, 1) + 8, part(5, 1) + 18))} />
            </>
          )}
          <Svg>{f >= part(5, 1) + 14 && [L + 240, R - 240].map((x) => <KeyIcon key={x} x={x} y={370} s={1.1 * pop(f, part(5, 1) + 14)} />)}</Svg>
          <Say f={f} at={on(5)} y={180} until={on(6)} size={56}>對方的半成品 ＋ 自己的秘密 ＝ 鑰匙</Say>
          <div style={{ opacity: fade(f, on(6) - 6, on(6) + 4) }}>
            <Head x={M} y={790} r={60} face={f > part(6, 1) ? "(；_；)" : "(¬_¬)"} label="路上的人" />
            <Tag x={M - 210} y={790} text="A" hot /><Tag x={M + 210} y={790} text="B" />
          </div>
          <Say f={f} at={part(6, 1)} y={180} until={on(7)} hot>少了秘密，做不出鑰匙</Say>
          <Say f={f} at={on(7)} y={180} size={68}>從半成品，倒推回秘密？</Say>
        </Two>
      </Show>
      <Show f={f} a={on(8)} b={on(9)}>
        <Svg>
          <path d={`${slope} L1590 850 L330 850 Z`} fill="rgba(157,176,196,0.14)" />
          <path d={slope} fill="none" stroke={BLUE} strokeWidth={12} strokeLinecap="round" />
          <circle cx={ball[0] + 14} cy={ball[1] - 48} r={42} fill={ORANGE} />
        </Svg>
        <Say f={f} at={part(8, 1)} y={180} x={760}>往前，很容易</Say>
        <Say f={f} at={part(8, 1) + 44} y={440} x={1560} size={60} hot>往回，很難</Say>
      </Show>
      <Show f={f} a={on(9)} b={on(11)}>
        <T x={960} y={160} size={56} align="center" opacity={fade(f, on(9, 0.15), on(9, 0.25))}>從 1 開始，一直乘以 2</T>
        {seq.map((n, i) => <React.Fragment key={n}><Tag x={330 + i * 240} y={350} text={String(n)} mono hot={i === 0} size={60} scale={pop(f, on(9, 0.2) + i * 8)} />{i > 0 && <T x={210 + i * 240} y={318} size={40} align="center" color={BLUE} opacity={fade(f, on(9, 0.2) + i * 8, on(9, 0.2) + i * 8 + 6)}>×2</T>}</React.Fragment>)}
        <T x={1480} y={304} size={64} opacity={fade(f, on(9, 0.45), on(9, 0.5))}>……</T>
        <div style={{ opacity: fade(f, part(9, 1), part(9, 1) + 10) }}>
          <T x={960} y={480} size={60} mono align="center"><>1048576 − {ONE_WAY.wrap} = <span style={{ color: ORANGE }}>48573</span></></T>
          <T x={960} y={575} size={40} align="center" color={BLUE}>滿了就減掉，再繼續乘</T>
        </div>
        <div style={{ opacity: fade(f, on(10), on(10) + 10) }}>
          <T x={960} y={690} size={72} align="center">秘密 ＝ 乘了 <span style={{ color: ORANGE }}>{comma(ONE_WAY.times * prog(f, [on(10), on(10, 0.8)]))}</span> 次</T>
        </div>
        <Source>示意用的小數字</Source>
      </Show>
      <Show f={f} a={on(11)} b={on(13)}>
        <T x={300} y={180} size={52}>知道次數，走捷徑</T>
        <Svg>{Array.from({ length: ONE_WAY.short }, (_, i) => <rect key={i} x={300 + i * 50} y={280} width={40} height={60} rx={8} fill={ORANGE} opacity={fade(f, part(11, 1) + i * 1.5, part(11, 1) + i * 1.5 + 3)} />)}</Svg>
        <T x={300} y={365} size={64} mono color={ORANGE} opacity={fade(f, part(11, 1) + 36, part(11, 1) + 44)}>26 次</T>
        <div style={{ opacity: fade(f, on(12), on(12) + 10) }}>
          <T x={300} y={530} size={52}>不知道次數，一個一個試</T>
          <div style={{ position: "absolute", left: 300, top: 630, width: 1300 * (tries / ONE_WAY.times), height: 60, borderRadius: 8, backgroundColor: BLUE }} />
          <T x={300} y={715} size={64} mono>{`${comma(tries)} 次`}</T>
        </div>
        <Source>一個一個試是最直接的方法，不是最快的。長條沒有照比例</Source>
      </Show>
      <Show f={f} a={on(13)} b={on(14)}>
        <Say f={f} at={on(13)} y={200} size={56}>這裡的小數字</Say>
        <T x={960} y={280} size={84} mono align="center">734211</T>
        <Say f={f} at={part(13, 1) - 20} y={470} size={56} hot>真的在用的，常見的一種有 76 位數</Say>
        <div style={{ position: "absolute", left: 230, width: 1460, top: 580, textAlign: "center", fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: 62, lineHeight: 1.4, color: ORANGE, wordBreak: "break-all" }}>{"7".padEnd(76, "0").slice(0, Math.round(76 * prog(f, [part(13, 1) - 20, off(13)])))}</div>
        <Source>X25519，約 2 的 252 次方。只列出位數，不是準確的數字</Source>
      </Show>
      <Show f={f} a={on(14)} b={len}>
        <Two>
          <Svg>{[L, R].map((x) => <KeyIcon key={x} x={x} y={370} />)}</Svg>
          <Head x={M} y={kf(f, [[on(15), 800], [on(15) + 24, Y - 110]])} r={kf(f, [[on(15), 60], [on(15) + 24, 120]])} face={f > on(15) ? "(¬‿¬)" : "(；_；)"} bad={f > on(15) + 24} />
          <Say f={f} at={on(14)} y={180} until={on(15)}>只能看，做不出鑰匙</Say>
          <Say f={f} at={on(15)} y={180} size={80} hot>如果他不只是看呢？</Say>
        </Two>
      </Show>
    </>
  );
};

// ------------------------------------------------------------ the man in the middle
export const Mid: React.FC = () => {
  const { f, on, off, part, len } = useChapter("mid");
  const k1 = part(3, 1);
  const known = f >= part(4, 1);
  const t6 = on(6);
  const box = kf(f, [[t6, L + 270], [part(6, 1), M - 220], [part(6, 2), M + 220], [off(6), R - 270]]);
  const inHands = f >= part(6, 1) + 4 && f < part(6, 2);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(8)}>
        <Two faces={[f > on(7) ? "(・∀・)" : "(・ω・)", f > on(7) ? "(・∀・)" : "(・ω・)"]}>
          <Head x={M} y={Y - 30} r={96} face={f > on(4) ? "(¬‿¬)" : "(¬_¬)"} bad={known} label={known ? "壞人" : "Wi-Fi 的主人"} labelY={Y + 76} hot={f < part(4, 1) + 30 && known} />
          {f < k1 && (
            <>
              <Tag x={kf(f, [[part(1, 1) - 20, L + 290], [off(1), M - 230]])} y={500} text="你的半成品" hot opacity={fade(f, on(1, 0.3), on(1, 0.4)) * (1 - fade(f, k1 - 12, k1))} />
              <Tag x={kf(f, [[on(2), M - 230], [on(2, 0.5), L + 270]])} y={590} text={f > part(2, 1) ? "我是網站" : "他的半成品"} opacity={fade(f, on(2), on(2) + 8) * (1 - fade(f, k1 - 12, k1))} />
            </>
          )}
          <Svg>
            {f >= on(3, 0.4) && <KeyIcon x={L} y={360} s={1.2 * pop(f, on(3, 0.4))} />}
            {f >= k1 && <KeyIcon x={M - 110} y={400} s={1.2 * pop(f, k1)} />}
            {f >= part(5, 1) && [M + 110, R].map((x) => <KeyIcon key={x} x={x} y={x === R ? 360 : 400} s={1.2 * pop(f, part(5, 1))} color={BLUE} />)}
          </Svg>
          <Say f={f} at={on(2, 0.2)} until={on(3)} y={180} size={56}>假裝是網站寄來的</Say>
          <Say f={f} at={k1} until={on(4)} y={180}>同一把鑰匙</Say>
          <Say f={f} at={part(4, 1)} until={on(5)} y={170} size={80} hot>你和壞人，做出了同一把鑰匙</Say>
          <Say f={f} at={part(5, 1)} until={t6} y={180} size={56}>左邊一把，右邊一把</Say>
          {f >= t6 && f < on(7) && (inHands ? <Post x={M} y={250} text="test-pass-0000" s={1.2 * pop(f, part(6, 1) + 4)} /> : <Post x={box} y={Y - 70} locked color={f < part(6, 2) ? ORANGE : BLUE} s={0.8} />)}
          <Say f={f} at={on(7)} y={180} size={64} until={on(8)}>兩邊的鎖，都是好的</Say>
        </Two>
      </Show>
      <Show f={f} a={on(8)} b={on(10)}>
        <T x={960} y={170} size={56} align="center">故意關掉瀏覽器的檢查</T>
        {f < on(9) - 8 && (
          <div style={{ opacity: 1 - fade(f, on(9) - 16, on(9) - 8) }}>
            <div style={{ position: "absolute", left: 760, top: 400, width: 400, height: 160, borderRadius: 80, backgroundColor: f > on(8, 0.55) ? "rgba(255,255,255,0.15)" : ORANGE }} />
            <div style={{ position: "absolute", left: kf(f, [[on(8, 0.45), 1018], [on(8, 0.55), 778]]), top: 418, width: 124, height: 124, borderRadius: 62, backgroundColor: FG }} />
            <T x={960} y={600} size={48} align="center" color={f > on(8, 0.55) ? GREY : ORANGE}>{f > on(8, 0.55) ? "不檢查" : "檢查中"}</T>
          </div>
        )}
        {f >= on(9) - 8 && <Runs f={f} at={on(9)} x={760} y={410} n={15} label="你和壞人同一把鑰匙" />}
        {f >= part(9, 1) - 8 && <Runs f={f} at={part(9, 1)} x={760} y={570} n={15} label="壞人讀到密碼" />}
        <Source>自己架的測試網路，真的瀏覽器</Source>
      </Show>
      <Show f={f} a={on(10)} b={len}>
        <Svg><KeyIcon x={960} y={430} s={2.4} /></Svg>
        <Head x={480} y={430} r={120} face="(・ω・)" label="你" labelY={570} hot />
        <Head x={1440} y={430} r={120} face={f > part(11, 1) ? "？" : "(・_・)"} label={f > part(11, 1) ? "是誰？" : "另一個人"} labelY={570} />
        <Say f={f} at={on(10, 0.4)} y={170} size={60} until={on(11)}>只有兩個人知道</Say>
        <Say f={f} at={part(11, 1)} y={160} size={76} hot>但另一個人，是誰？</Say>
        <Box x={560} y={700} w={800} h={100} r={50} opacity={fade(f, on(10), on(10) + 10)}><T x={397} y={20} size={42} align="center" color={GREY}>做鑰匙的方法，只管到這裡</T></Box>
      </Show>
    </>
  );
};
export { comma, FG };
