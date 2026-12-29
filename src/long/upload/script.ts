// The narration of UploadCallLong, one subtitle per line. This is the only
// place the words live: subtitles and scene timing all come from here.
// "|" splits a line that is too long for one subtitle.
//
// A line lasts as long as its take in takes.json (seconds). Lines that have no
// take yet get an estimate from their length.
import { OPENER_FRAMES } from "../opener";
import takes from "./takes.json";

export const FPS = 30;

export type Line = { id: string; say: string; gap?: number }; // gap: silence after it, in seconds
export type Chapter = { id: string; title: string; lines: Line[] };

const lines = (id: string, rows: (string | [string, number])[]): Line[] =>
  rows.map((r, i) => {
    const [say, gap] = typeof r === "string" ? [r, undefined] : r;
    return { id: `${id}-${String(i + 1).padStart(2, "0")}`, say, gap };
  });

export const SCRIPT: Chapter[] = [
  {
    id: "cold", // plays before the opener
    title: "",
    lines: lines("cold", [
      "你正在開視訊會議，講到一半，|對方的臉停住了。",
      "你說的話，對方隔了一下才有反應。|兩個人開始搶話，然後同時說：你先講。",
      "這時候你發現，|家裡有人正在上傳一支很大的影片。",
      "你打開測速，數字很正常，|跟平常一樣快。",
      ["奇怪了。網路沒有變慢，|那慢的到底是什麼？", 0.6],
    ]),
  },
  {
    id: "cause",
    title: "抓出原因",
    lines: lines("cause", [
      "我們把它當成一個案子來查。先認識一個詞。",
      ["資料在網路上，不是一整份送出去的，|會先切成一小塊一小塊。每一塊，叫做封包。", 0.5],
      "你的畫面和聲音是封包，|家人上傳的影片，也是封包。|它們從你家出去，走的是同一條路。",
      "我在電腦裡模擬了這條路。它每秒可以送 10 Mb，|一個封包從這頭走到那頭，大約 21 毫秒。",
      "1 毫秒是千分之一秒，|所以 21 毫秒，你完全感覺不到。",
      ["這個時間，叫做單程時間。等一下就盯著它看。", 0.5],
      "然後我在這條路上，|一邊固定送小封包，當作視訊，|一邊開始上傳大檔案。",
      ["第一個嫌疑犯：路太窄，視訊擠不過去。", 0.5],
      "不是。這個模擬的視訊，每秒只要 0.8 Mb，|連這條路的十分之一都不到。",
      ["第二個嫌疑犯：封包在路上弄丟了。", 0.5],
      "也不是。跑了三輪，|總共 6,600 個視訊封包，只掉了 4 個。",
      ["那就剩下第三個：它們都有到，|只是到得很晚。", 0.5],
      "看單程時間。上傳開始之前，21 毫秒。",
      "上傳開始後，1 秒過去，2 秒過去，|它一路往上爬，爬了將近 10 秒。",
      ["後來就在五百毫秒上下。取中間的數字，|大約是 490 毫秒，將近半秒。", 0.6],
      "半秒聽起來不多，但視訊是兩個人在對話。|你說完一句，對方要半秒後才聽到，|回答還得再走回來。",
      "國際電信聯盟有一份建議，|規劃網路的時候，單程不要超過 400 毫秒。|而且視訊這種一來一往的事，|更短的延遲就可能受影響。",
      "所以案子破了一半。封包沒有掉，路也夠寬，|多出來的那四百多毫秒，全部花在同一個地方。",
      ["就是這裡，路口。它們在排隊。", 0.5],
      "視訊的封包很小，可是它前面，|排了幾百個上傳的封包。|它只能等前面的一個一個過完。",
      "這也解釋了測速。|測速主要告訴你，一秒能過多少東西。|它不一定會告訴你，要排多久。",
      ["路有多寬，和隊伍有多長，是兩件事。", 0.9],
    ]),
  },
  {
    id: "why",
    title: "為什麼會塞",
    lines: lines("why", [
      "那麻煩就來了：|路口為什麼要讓人排這麼長？",
      "先看路口在做什麼。你家裡面的網路通常很快，|出去的那條路比較窄。東西進來得快，出去得慢，|路口就得有個地方讓它們先等著。",
      ["這個等待的地方，叫做緩衝區。", 0.6],
      "不能不要它。封包常常不是平均地來，|而是一次來一群。|沒有地方等，後面那些就只能直接丟掉。",
      "所以留緩衝區，是對的。問題是，要留多大？",
      ["直覺會說越大越好，這樣就不會掉。|先記住這個想法。", 0.5],
      "再看另一邊，上傳的那台電腦。|它想要越快越好，可是它看不到這條路有多寬，|也看不到路口排了多少人。",
      "所以它只能試。|先送一點，沒事，就再多送一點。",
      "一直加，加到有封包掉了，它才知道：|太多了，退一點。然後又開始往上加。",
      "這種邊試邊調整的做法，叫做壅塞控制。|很多電腦預設的方法，都是用「掉了」當作信號。",
      "這也沒有錯。|沒有它，大家都拚命送，路就真的癱瘓了。",
      ["但是，把這兩件事放在一起看。", 0.4],
      "上傳的電腦，要等到有封包掉了才會退。|路口呢，要等到排滿了，才會掉。",
      "所以在掉之前，它會一直把隊伍往上堆。",
      "緩衝區留得越大，隊伍就能排得越長。|而你的視訊，就排在這條隊伍的最後面。",
      "來算算看。在這條路上，|一個大封包要 1.2 毫秒才能通過。",
      ["前面排 100 個，要等 120 毫秒。|排 500 個，就是 600 毫秒。", 0.5],
      "實測也是這樣。最多排 100 個的時候，|視訊的單程大約是 113 毫秒。|改成最多排 500 個，|變成大約 490 毫秒，最高到過 600。",
      "那上傳有沒有比較快？沒有。|兩種都是每秒大約 8.9 Mb。",
      ["多留的空間，沒有讓任何人變快，|只是讓大家等得更久。", 0.6],
      "500 個是我的實驗設定，故意排得很長，|讓你看得清楚，不代表你家就是這樣。",
      "不過這種事真的在發生。|美國的通訊主管機關 FCC，2022 年量了一批家庭的網路，|看上傳塞滿的時候，來回一趟要多久。",
      "平常，大約是 7 到 34 毫秒。上傳一塞滿，|走電話線的四家業者，有三家超過 600 毫秒。|走有線電視線路的，大約是 90 到 250 毫秒。",
      "光纖最好，三家都在 50 毫秒以內。|所以如果你家是光纖，問題可能不在這裡。|等一下會教你怎麼量。",
      "道理很簡單：同樣長的隊伍，|路越窄，就等得越久。",
      "所以沒有人做錯事。|路口怕東西掉，所以留了空間。|上傳想要快，所以把它填滿。",
      ["兩個合理的決定加在一起，|就變成你的視訊在排隊。", 0.9],
    ]),
  },
  {
    id: "tricks",
    title: "實測三招",
    lines: lines("tricks", [
      "知道慢在排隊，就可以動手了。|同一條路、同一個上傳，我試了三招。",
      "每一招都看兩個數字：|視訊要等多久，還有上傳付出了什麼。",
      ["先記住什麼都不做的樣子：大約 490 毫秒。", 0.5],
      "第一招，把隊伍縮短。|最多只能排 20 個，再來的就丟掉。",
      "視訊變成大約 35 毫秒。|上傳呢？還是 8.9 Mb，沒有變慢。",
      "在這個實驗裡，看起來沒有缺點。|但真實的路上，如果一次來了一大群封包，|太短的隊伍就容易掉。|所以也不是越短越好，要剛剛好。",
      "有些設備會自己調整隊伍的長短。|2020 年，美國的網路業者 Comcast |比較過兩款幾乎一樣的數據機，|一款會管理隊伍，一款不會。",
      ["上傳塞滿的時候，不會管理的那款，|來回平均大約 250 毫秒。|會管理的那款，大多在 15 到 30 毫秒。|這是他們自己做的測試，總共兩萬六千多次。", 0.6],
      "第二招，不要排在一起。|視訊排一條，上傳排另一條，路口輪流放行。",
      "這時候上傳的隊伍還是很長，|但視訊不用等它了。單程回到大約 22 毫秒，|跟沒人上傳的時候差不多。上傳還是 8.9 Mb。",
      "就像超市多開一個結帳櫃台，|給只買一瓶水的人。|前面那台堆滿的推車還在，只是不擋你了。",
      ["我用的是最簡單的分法。真實的設備會更聰明一點，|它不用知道誰是視訊，|只要把不同的連線分開就好。", 0.6],
      "第三招，讓上傳自己慢一點。|把它的速度限制在這條路的 85%。",
      "路口來得及消化，隊伍就排不起來。|視訊的單程也是大約 22 毫秒，|上傳變成 8.5 Mb。",
      ["它的代價最清楚：上傳慢了一點。|而且你得先知道，路到底有多寬。", 0.6],
      "最後，一定有人會問：那我直接升級呢？",
      "我也試了。頻寬加倍，|隊伍上限一樣是 500 個。|視訊的單程是大約 260 毫秒。",
      "隊伍走得比較快，等待少了將近一半，|所以有幫助。|但是跟前面三招的二、三十毫秒比，還差得遠。|因為上傳還是會試著把路填滿，|該排的隊，還是在排。",
      ["三招放在一起看。它們都沒有把路變寬，|改的都是同一件事：|不要讓視訊，排在那條長長的隊伍後面。", 0.9],
    ]),
  },
  {
    id: "home",
    title: "你家怎麼修",
    lines: lines("home", [
      "那你家是不是這樣？可以自己量。",
      "重點是，不要只測有多快。|要測忙的時候，要等多久。",
      ["如果你用 Mac，打開終端機，輸入 networkQuality。|它會把網路塞滿，再看這時候的反應有多快。", 1.2],
      "其他電腦也可以。先用 ping，|它會一直問某個網站：你在嗎？|然後告訴你，等了多久才有回答。",
      ["讓它跑著，記下平常的數字。|接著開始上傳一個大檔案，再看一次。", 0.6],
      "如果數字只多一點點，那你的視訊會卡，|可能是別的原因，例如 Wi-Fi 訊號。",
      ["如果一開始上傳，數字就跳高好幾倍，|上傳停了又恢復，那很可能就是在排隊。", 0.6],
      "要怎麼改善？從最簡單的開始。",
      "第一個，在上傳的軟體裡限速。|有些雲端硬碟就有這個設定。|不要讓它用滿，留一點空間。這就是剛剛的第三招。",
      "第二個，看看你的路由器。有些機種有一個功能，|叫做智慧佇列管理，英文縮寫是 SQM。",
      "打開之後，要把上限設得比實際速度低一點。",
      "為什麼要低一點？因為這樣，|隊伍才會排在你自己的路由器裡，|而不是排在你管不到的設備裡。",
      "排在自己家，它就能幫你把視訊和上傳分開，|也不讓隊伍變得太長。前兩招，一次用上。",
      "每一台路由器的畫面都不一樣，|有的也沒有這個功能。|先記住名字，再去查你的型號。",
      ["至於升級，如果你本來就常常不夠用，|當然有幫助。但如果問題是排隊，|先處理隊伍，可能比較划算。", 0.8],
    ]),
  },
  {
    id: "end",
    title: "",
    lines: lines("end", [
      "回到一開始的畫面。|同一條路，同一個人在上傳。",
      "這次，視訊有自己的隊伍。",
      "路沒有變寬，上傳也還在跑。|變的，只有排隊的方式。",
      ["所以下次網路很快，卻還是卡，|不要只問它有多快。|再問一句：我在排誰的隊？", 0.6],
      ["塞車時，慢在排隊。", 5],
    ]),
  },
];

const RATE = 4.6; // characters a second, a calm pace for this kind of talk
// Digits and Latin words take about as long as half a Chinese character per letter.
const weight = (s: string) => [...s].reduce((n, c) => n + (/[，。：？、|「」]/.test(c) ? 0.9 : c === " " ? 0 : c.charCodeAt(0) < 256 ? 0.55 : 1), 0);

export type Cue = { id: string; from: number; to: number; text: string }; // frames, film time
export type Section = { id: string; title: string; from: number; to: number; at: Record<string, Cue> };

const HEAD = 1.6; // seconds of chapter title before the first word

export const { sections, cues, total } = (() => {
  let t = 0;
  const cues: Cue[] = [];
  const sections: Section[] = SCRIPT.map((ch, k) => {
    const from = t;
    t += Math.round((k === 0 ? 1.2 : ch.title ? HEAD : 0.4) * FPS);
    const at: Record<string, Cue> = {};
    for (const l of ch.lines) {
      const { say } = l;
      const take = (takes as Record<string, number>)[l.id];
      const len = Math.round((take ?? weight(say.replace(/\|/g, "")) / RATE) * FPS);
      const parts = say.split("|");
      const all = parts.reduce((n, p) => n + weight(p), 0);
      let done = 0;
      for (const p of parts) {
        const a = Math.round(t + (done / all) * len);
        done += weight(p);
        cues.push({ id: l.id, from: a, to: Math.round(t + (done / all) * len), text: p.trim() });
      }
      at[l.id] = { id: l.id, from: t, to: t + len, text: say };
      t += len + Math.round((l.gap ?? 0.25) * FPS);
    }
    const to = t;
    if (k === 0) t += OPENER_FRAMES; // the scene first, then the opener
    return { id: ch.id, title: ch.title, from, to, at };
  });
  return { sections, cues, total: t };
})();
export const OPENER_AT = sections[0].to;
export const FILM_AT = sections[1].from; // the first chapter, after the opener
export const lineAt = (id: string) => {
  for (const s of sections) if (s.at[id]) return s.at[id];
  throw new Error(`No line ${id}`);
};
