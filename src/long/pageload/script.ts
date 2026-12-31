// The narration of PageLoadLong, one subtitle per line. This is the only place
// the words live: subtitles and scene timing all come from here.
// "|" splits a line that is too long for one subtitle.
//
// A line lasts as long as its take in takes.json (seconds). Lines that have no
// take yet get an estimate from their length.
import { OPENER_FRAMES } from "../opener";
import takes from "./takes.json";

export const FPS = 30;

type Line = { id: string; say: string; gap?: number }; // gap: silence after it, in seconds
type Chapter = { id: string; title: string; lines: Line[] };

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
      "同一個小網頁，|兩台電腦同時按下 Enter。",
      "右邊這台，網速是左邊的十倍。|你猜，它會快多少？",
      ["266 毫秒，和 265 毫秒。|幾乎一樣。", 0.5],
      "網速加快十倍，只差了 1 毫秒，|也就是千分之一秒。",
      "這不是算錯。各量了 15 次，|結果都差不多。",
      ["那按下 Enter 之後，|時間到底花在哪裡？", 0.6],
    ]),
  },
  {
    id: "rules",
    title: "",
    lines: lines("rules", [
      "這支影片會跟著一次 Enter，從頭走到尾。|每走一步，就看一次碼表。",
      "先說好條件。這是電腦模擬的網路，|網頁是一個 60 KB 的小檔案。",
      "每秒可以送 20 Mb，|從你家到網站，走一趟來回要 40 毫秒。",
      ["請記住「來回」這兩個字。|等一下它會一直出現。", 0.6],
    ]),
  },
  {
    id: "dns",
    title: "查地址",
    lines: lines("dns", [
      "你打的是網站的名字。可是網路送東西，|靠的是地址，一串叫做 IP 的數字。",
      "名字是給人記的，地址是給電腦用的。",
      ["所以第一步不是去找網站，是先去問：|這個名字，住在哪裡？", 0.4],
      ["負責回答的，是一套叫做 DNS 的系統。|你可以把它想成網路的電話簿。", 0.5],
      "你的電腦通常不自己翻，|而是問一台專門幫忙查的伺服器。|它如果剛好記得，就馬上回你。",
      "如果它也不記得，就要一層一層問下去：|先問誰管 .com，再問誰管這個名字，|最後才拿到地址。那會更久。",
      "這次實驗用的是最順利的情況：|它已經知道答案。",
      ["就算這樣，還是花了 42 毫秒。|問題走過去，答案走回來，|剛好是一趟來回。", 0.6],
      "注意，到現在為止，|你連網站的門口都還沒到。",
      ["好消息是，問過一次，電腦通常會先記著。|答案上會寫著可以記多久，時間到了才要再問。", 0.8],
    ]),
  },
  {
    id: "port",
    title: "找對門",
    lines: lines("port", [
      "有了地址，就能找到那台電腦。|但是一台電腦上，可能同時有很多服務：|網站、收信、檔案。",
      "它們共用同一個地址。|你的信到了，要交給誰？",
      ["所以每個服務，都守著一扇有號碼的門。|這個號碼叫做連接埠，英文是 port。", 0.5],
      "網址裡通常看不到它，瀏覽器會自己補上。|網址開頭是 https，就去敲 443 號門。",
      "敲錯門會怎樣？實際試一次。|同一台電腦，443 號有人，3000 號沒人。",
      ["敲 443，|走過去，走回來，41 毫秒後連上了。", 0.4],
      ["敲 3000，也是 41 毫秒，|得到的回答是：這裡沒有人。", 0.4],
      "有趣的是，被拒絕也要花一趟來回。|因為你得走到門口，才知道沒有人。",
      "有些電腦會選擇完全不回答。|那你就只能一直等，等到自己放棄。",
      "所以「馬上說連不上」|和「轉很久才說連不上」，|可能是兩種不同的問題。",
      ["找門這件事本身，不用另外花時間。|號碼就寫在信封上，跟著下一步一起送出去。", 0.8],
    ]),
  },
  {
    id: "tcp",
    title: "確認準備好",
    lines: lines("tcp", [
      "門找到了，可以要網頁了嗎？|還不行。",
      "網路不保證每封信都會到。|所以開始之前，兩邊要先確認，|彼此都聽得到對方。",
      "第一封，|你的電腦說：在嗎？",
      "第二封，|網站說：在，你聽得到嗎？",
      ["第三封，|你的電腦說：聽得到，開始吧。", 0.4],
      ["這就是三次握手。|這種先確認、再送東西的規則，叫做 TCP。", 0.5],
      ["為什麼不是兩次就好？|一問一答，不就夠了？", 0.5],
      "想像有一封很久以前寄出的「在嗎」，|在路上耽擱了，現在才到。",
      "網站分不出它是新的還是舊的，|照樣回答「在」。",
      "如果兩次就算數，|它會一直等一個根本沒有要來的人。",
      ["有了第三次，你的電腦就能說：|這不是現在要的，取消。", 0.5],
      "第三封不用等回答，|後面的東西可以馬上跟著送。|所以握手三次，只多等一趟來回，41 毫秒。",
      ["兩趟來回過去了。網頁呢？|一個字都還沒要。", 0.8],
    ]),
  },
  {
    id: "key",
    title: "做出同一把鑰匙",
    lines: lines("key", [
      "網址開頭是 https，|代表接下來的內容要上鎖。|因為這條路上，可能有人在看。",
      "上鎖就需要鑰匙，而且兩邊要有同一把。|可是如果把鑰匙寄過去，|路上的人不就也拿到了？",
      ["所以，鑰匙不寄。|兩邊各自做出同一把。", 0.5],
      "兩邊各想一個秘密，誰都不說。|用自己的秘密做出半成品，寄給對方。",
      "收到對方的半成品，再加上自己的秘密，|就變成鑰匙。",
      ["路上的人只看得到兩個半成品。|少了秘密，就做不出鑰匙。", 0.5],
      "聽起來像變魔術。|用小小的數字，親手做一次就懂了。",
      "這是一個有 19 格的圈。|滿 19，就從頭繞回來。",
      "規則只有一個：從 1 開始，|每跳一次，就乘以 3。",
      "你的電腦偷偷決定，跳 3 次。|1 變 3，3 變 9，9 變 27。",
      ["27 超過了，減掉 19，停在 8。", 0.5],
      ["網站也偷偷決定，跳 5 次。|一樣的規則，停在 15。", 0.5],
      "8 和 15 就是半成品，大方寄出去。|跳了幾次是秘密，不說。",
      "現在換過來。你的電腦拿到 15，|從 1 開始，每次改成乘以 15，|一樣跳 3 次，停在 12。",
      ["網站拿到 8，每次乘以 8，|一樣跳 5 次。也停在 12。", 0.6],
      ["為什麼會一樣？|因為兩邊其實都是把 3 乘了 15 次。|三乘五，和五乘三，都是 15。", 0.6],
      "路上的人有 8 和 15，但不知道各跳了幾次。|把兩個相乘，得到的是 6，不是 12。",
      ["當然，19 格太小了，一格一格試就會中。|真的在用的，常見的一種大約有 76 位數那麼多格。|用現在的電腦，試不完。", 0.6],
      "還少一件事：你怎麼知道，|跟你做鑰匙的真的是那個網站？",
      "所以網站會同時拿出憑證，|像一張有人擔保的證件，證明這個名字是它的。|瀏覽器檢查過了，才會繼續。",
      ["憑證只證明名字，不證明它是好人。|假網站也可以用自己的名字，申請自己的憑證。", 0.5],
      "這一步花了 48 毫秒，也是一趟來回，|再加上一點計算的時間。",
      "不加密的話，總共是 222 毫秒，加密是 266。|安全的代價，大約就是一趟來回。",
      ["有一種比較新的做法，叫做 HTTP/3，|可以把確認和做鑰匙合成一趟。|這次沒有量它。", 0.8],
    ]),
  },
  {
    id: "data",
    title: "一塊一塊送來",
    lines: lines("data", [
      "現在，才輪到你真正想做的事：|跟網站要這一頁。",
      "這句話走過去，第一批內容走回來，|又是一趟來回，41 毫秒。",
      ["停下來看一下碼表。172 毫秒。|總共 266 毫秒的等待，已經用掉大約 65%，|網頁的內容才剛要到。", 0.5],
      "前面這四步，查地址、確認、做鑰匙、開口要，|都是很小的信。|路再寬，小信也不會走得比較快。",
      ["那剩下的呢？|總該輪到網速了吧。", 0.4],
      "網頁不是一次送來的，會先切成一小塊一小塊，|每一塊叫做封包。|這個網頁，大約四十幾塊。",
      "網站第一次見到你，不知道這條路有多寬。|所以它很小心，先送十塊左右，|然後停下來等。",
      "你的電腦每收到一些，就寄出回條，|說：收到了。",
      "網站看到回條，知道路沒問題，|下一批就加倍。|十塊，二十塊，再把剩下的送完。",
      "所以第一批到了之後，還要再等大約兩趟。|它等的主要是回條，不是路寬。",
      ["這就是答案。|網速快十倍，回條不會快十倍。", 0.8],
      ["回條還有另一個用處。|路上如果掉了一塊，怎麼辦？", 0.4],
      "先故意掉中間的一塊。後面的陸續到了，|回條會告訴網站：第二十塊沒看到。|網站馬上補寄。",
      ["總共只多了大約 6 毫秒。|補寄的時候，其他的還在路上，幾乎沒有白等。", 0.5],
      "再來，一樣只掉一塊，|但是掉最後一塊。",
      ["550 毫秒。多了大約 285 毫秒，|比原本的整個過程還要久。", 0.5],
      "比較合理的解釋是：最後一塊後面，|沒有別的東西了。|沒有人能告訴網站，少了一塊。",
      "它只能等。等到夠久了還沒有回條，|才決定再寄一次。",
      ["所以有時候網頁明明快好了，|卻停在最後一點點。|原因很多，這是其中一種可能。", 0.8],
    ]),
  },
  {
    id: "fast",
    title: "怎麼變快",
    lines: lines("fast", [
      "把整條時間線攤開來看。|查地址、確認、做鑰匙、開口要，各一趟，|送內容大約兩趟。加起來，大約六趟來回。",
      ["知道時間花在哪，就能猜怎麼變快。|有三種辦法，一個一個試。", 0.4],
      ["第一招，網速加快十倍。你已經看過了，|266 變 265，幾乎沒有差別。", 0.5],
      "第二招，網速不變，把網站搬近一點。|一趟來回，從 40 毫秒變成 10 毫秒。",
      "266 變成 83 毫秒，少了大約七成。|因為六趟來回，每一趟都變短了。",
      ["這就是為什麼很多網站，會把同樣的內容|放在世界各地的機器上，讓你就近去拿。", 0.5],
      "第三招，什麼都不改，|馬上再開一次同一個網站。",
      ["68 毫秒。因為連線還開著，|地址不用查，不用再確認，鑰匙也還在。|只剩下開口要，和送過來。", 0.6],
      ["那花錢升級網速，是不是就沒用？|先別急著下結論。", 0.4],
      "把網頁換成大的，2 MB，|大約是剛剛的 33 倍。其他都不變。",
      "原本要 1082 毫秒。|網速加快十倍，變成 467 毫秒，|少了一半以上。",
      ["反過來，把網站搬近，|只從 1082 變成 892，少了不到兩成。", 0.5],
      "結果剛好相反。東西小的時候，|你等的是來回，距離近才有用。",
      ["東西大的時候，|你等的是把它送完，路寬才有用。", 0.5],
      "所以網速快不快，不是只有一個數字。|下載大檔案，看的是頻寬。",
      "點開一個小頁面，看的更多是延遲，|也就是一趟來回要多久。",
      ["下次測速，除了每秒多少 Mb，|也看一下旁邊寫著延遲或 ping 的數字。|那就是一趟來回的時間。", 0.8],
    ]),
  },
  {
    id: "end",
    title: "",
    lines: lines("end", [
      "再按一次 Enter。|這次你看得到它在做什麼了。",
      "先問地址。敲對門，確認彼此都在。|各自做出同一把鑰匙。開口要網頁。",
      ["一塊一塊收，少了就補。", 0.5],
      ["所以小網頁快不快，常常不是看路有多寬，|而是要跑幾趟，每趟有多遠。", 0.6],
      "最後說清楚，這次的實驗有哪些沒算到。|真的網頁常有很多檔案，還要花時間畫出來。",
      "真的網站要時間準備內容，|路上也會塞車。",
      ["所以這些數字，不是你家的速度。|它們告訴你的是，時間會躲在哪裡。", 0.6],
      "實驗的程式和完整數字都放在說明欄，|歡迎自己跑一次。",
      ["歡迎留言，說說你遇過最慢的網頁。", 2.5],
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
export const FILM_AT = sections[1].from; // the first scene after the opener
export const lineAt = (id: string) => {
  for (const s of sections) if (s.at[id]) return s.at[id];
  throw new Error(`No line ${id}`);
};
// Film frame at a share of a line, or where one of its subtitles starts.
export const when = (id: string, share = 0) => {
  const l = lineAt(id);
  return Math.round(l.from + share * (l.to - l.from));
};
export const cueAt = (id: string, k: number) => {
  const c = cues.filter((x) => x.id === id)[k];
  if (!c) throw new Error(`${id} has no subtitle ${k}`);
  return c.from;
};
