// The narration of ReliabilityLong, one subtitle per line. This is the only
// place the words live: subtitles, scene timing and the recording sheet all
// come from here. "|" splits a line that is too long for one subtitle.
//
// A line lasts as long as its take in takes.json. Lines that have no take yet
// get an estimate from their length, so the film can be built before recording.
import { OPENER_FRAMES } from "../opener";
import takes from "./takes.json";

export const FPS = 30;

export type Line = { id: string; say: string; gap?: number }; // gap: silence after it, in seconds
export type Chapter = { id: string; title: string; lines: Line[] };

// A row with a key is an aside that explains a word on its own card (cards.tsx).
// It doesn't count in the line numbers, so scenes keep their cues.
type Row = string | [string, number] | { key: string; say: string; gap?: number };
const lines = (id: string, rows: Row[]): Line[] => {
  let n = 0;
  return rows.map((r) => {
    if (typeof r === "object" && !Array.isArray(r)) return { id: `${id}-${r.key}`, say: r.say, gap: r.gap };
    n += 1;
    const [say, gap] = typeof r === "string" ? [r, undefined] : r;
    return { id: `${id}-${String(n).padStart(2, "0")}`, say, gap };
  });
};

export const SCRIPT: Chapter[] = [
  {
    id: "open",
    title: "可靠的代價",
    lines: lines("open", [
      "這裡有兩條一模一樣的路，單程都是 50 毫秒。",
      "我把同一份資料切成 100 小塊，兩邊各寄一次，路上一塊都沒掉。",
      ["左邊花了 0.46 秒。右邊，花了 10 秒。", 0.8],
      "差了超過 20 倍，而且兩邊用的是同一套寄送規則。",
      "右邊唯一的不同，是每寄一塊，就停下來等對方說收到。",
      "等待，就是可靠的代價。",
      "要把資料送得又對又完整，每一步都要付出時間。",
      { key: "packet", say: "先認識兩個詞。|資料在網路上，會切成一小塊一小塊寄，每一塊叫做封包。" },
      { key: "tcp", say: "負責讓這些封包一個不少、順序不亂的規則，叫做 TCP。|很多網頁和下載，都是靠它送到的。", gap: 0.5 },
      ["接下來就看，TCP 把時間花在哪裡，又有哪些可以省下來。", 1],
    ]),
  },
  {
    id: "setup",
    title: "還沒傳資料，就在等",
    lines: lines("setup", [
      "先看最前面。你打開一個網頁，內容還沒開始傳，就已經在等了。",
      "電腦要用 IP 才找得到對方，那是一串數字地址。|所以要先問 DNS：這個網址的 IP 是多少？它就像電話簿。|這樣一問一答，就是一趟。",
      "接著跟伺服器打招呼，這叫握手。|我先說：我想連線，我的編號從這裡開始。|對方回：收到，我的編號從那裡開始。",
      "這時候我知道對方在，也準備好收了。這樣又用掉一趟。",
      "一趟來回的時間，叫做 RTT。|記住這個詞，後面的等待，幾乎都用它來算。",
      "為什麼要先講好編號？|因為等一下每一段資料，都靠編號辨認。",
      "這個編號不能固定從零開始。|太好猜的話，別人就能偽造資料插進來。",
      "握手完成後，兩台電腦各自記住雙方的 IP 和 Port。|IP 找到是哪一台電腦，Port 找到是電腦裡的哪個程式。",
      "所謂的連線，路上並沒有真的接起一條線，|它只是兩端各自記著的一份狀態。",
      "接下來是加密，叫做 TLS，網址列的鎖頭就是它。|這又要一趟，用來交換鑰匙、確認對方的身分。",
      "然後才輪到真正的要求：請給我網頁。|所以網頁的第一個字，要到第三趟才會回來。",
      ["實測，從開始連線，算到第一個字回來。只有 TCP，203 毫秒。|加上 TLS 加密，306 毫秒，剛好多一趟。|還有一種比較新的規則，叫 QUIC，它把兩次握手併成一次，|只要 210 毫秒。最後一段會講它怎麼做到。", 0.6],
      "所以連線一次就重複使用，可以省下前面這幾趟。",
      ["路準備好了。但是路不保證送到，那要怎麼知道東西到了？", 0.8],
    ]),
  },
  {
    id: "number",
    title: "怎麼知道掉了",
    lines: lines("number", [
      "TCP 的做法是編號。資料裡的每一個位元組，都有自己的號碼。",
      "這個封包裝了第 1 到 1448 號，|下一個封包就從 1449 開始。",
      "對方收到後，會回一個確認，簡寫是 ACK，上面寫著 1449。|意思是：1449 以前的我都有了，接下來請給我 1449。",
      "好處是，確認本身掉了也沒關係，下一個確認會蓋過它。",
      "壞處是，中間缺一塊時，它只能一直重複說：我還在等這一塊。",
      "所以後來多了一個欄位，叫做 SACK，|讓對方可以補一句：後面這幾段，其實已經收到了。",
      ["有了編號，就能判斷什麼東西掉了。判斷的方法有兩種。", 0.4],
      "第一種是等。寄出去就開始計時，時間到了還沒有確認，就重寄。",
      "我在一條幾乎沒有延遲的路上，故意丟掉一個封包。|後面沒有別的封包，電腦等了 0.205 秒才重寄。",
      "這個時間是電腦自己算的。在 Linux 上，|大約是一趟 RTT，再加上至少 0.2 秒。",
      "第二種是推測。如果後面寄的都到了，前面的還沒到，那它大概是掉了。",
      "這時候就不用等計時器，可以直接補寄。|這樣只要多花大約一趟來回。",
      ["但推測會猜錯。", 0.4],
      "這是另一次實測。這條路一個封包都沒丟，|只是讓三成的封包多走 15 毫秒。",
      "100 塊資料裡，有 24 塊比後面的還晚到。",
      "結果 TCP 還是重寄了 2 塊。|從寄件端看，晚到和掉了，看起來一模一樣。",
      "等久一點，就比較不會猜錯，但真的掉了會補得更慢。|等短一點，剛好相反。",
      ["這是第一個沒有標準答案的取捨。後面還會遇到好幾個。", 0.8],
    ]),
  },
  {
    id: "window",
    title: "路上該放多少封包",
    lines: lines("window", [
      "回到開場那 10 秒。每寄一個就等一趟，100 個封包就是 100 趟。",
      "每趟 0.1 秒，剛好 10 秒。這條路大部分的時間是空的。",
      "解法是不要等。先寄一批出去，再等確認。",
      "已經寄出、還沒收到確認的封包，有一個數量上限，叫做視窗。",
      "Linux 第一批放 10 個。確認回來，就放更多。|所以 100 個封包，四五趟就送完了。",
      ["那麼，視窗應該開到多大？", 0.5],
      "把這條路想成一根水管。|裝得下多少水，看它多粗，也看它多長。",
      "粗細是頻寬，也就是每秒能通過多少資料。長度是來回的時間。|兩個相乘，就是這條路裝得下的量。",
      "拿實測來驗算。頻寬 8 Mbps，也就是每秒八百萬個位元。|乘上量到的 RTT，118 毫秒，換算成封包，是 78.8 個。",
      ["電腦實際開的視窗，平均是 78.9 個。幾乎完全一樣。", 0.8],
      "不過你可能發現了，這條路單程 50 毫秒，來回應該是 100，不是 118。",
      "多出來的 18 毫秒，是在排隊。",
      "視窗比水管裝得下的還大，多的封包沒有消失，它們堆在路口排隊。",
      "現在把路變窄，剩下 1.5 Mbps。",
      "水管只裝得下 12 個多，但電腦還是放了 30 幾個出去。",
      ["RTT 變成 260 毫秒。其中 160 毫秒，都在排隊。", 0.6],
      "注意，這時候沒有封包被丟掉，路也一直是滿載的。|但是所有經過這個路口的人，都要多等 160 毫秒。",
      "你一邊上傳大檔案，一邊開視訊會覺得卡，常常就是這個原因。|這種隊伍太長的問題，叫做 bufferbloat。",
      ["那讓路口可以排更多，會比較好嗎？|我從最多排 20 個，放寬到 100 個，再跑一次。|丟掉的少了一點，但變窄之後，RTT 從 260 毫秒變成 900 毫秒。", 0.6],
      ["所以視窗太小，路是空的。視窗太大，大家一起排隊。|問題是，沒有人會告訴你路有多寬。", 0.8],
    ]),
  },
  {
    id: "congestion",
    title: "只能用猜的",
    lines: lines("congestion", [
      "寄件端看不到路口，也不知道旁邊還有誰在用。|它能看到的，只有自己的確認有沒有回來。",
      "所以 TCP 只能一邊寄、一邊猜，猜出來的上限叫做壅塞視窗。|壅塞，就是塞車的意思。",
      "一開始什麼都不知道，就從 10 個開始，每一趟翻倍。|這個階段叫慢啟動。名字叫慢，其實很快。",
      "看實測。0.3 秒左右就衝過頭了，路口排不下，|一口氣丟掉 21 個封包。這就是掉包。",
      "翻倍的問題就在這裡：|等你知道滿了，多寄的那一批早就在路上了。",
      "之後改成一點一點加。遇到掉包，就退一步。",
      "退多少，有不同的公式。經典的叫 Reno，|一次退一半，然後每一趟加 1。",
      "Linux 常用的叫 CUBIC，只退到七成。|它會先快速接近上次出事的地方，在附近放慢，沒事再加速往上。",
      ["兩條都是實測。路在第 4 秒變窄，第 10 秒恢復。", 0.5],
      "變窄的瞬間，兩邊都掉了一大批，也都在一秒內退了下來。",
      "恢復之後，沒有人通知它們。兩邊都花了好幾秒，才慢慢試出路又變寬了。",
      ["它們有一個共同的盲點：要等到掉包，才知道塞車。", 0.4],
      "可是掉包，代表路口的隊伍已經排滿了。|也就是說，它們習慣先把隊伍塞滿，再退一步。",
      "路口可以排隊的空間，叫做緩衝區。|它越大，隊伍就越長，每個人等得越久。",
      "所以有人換了一個問題，這個公式叫 BBR。|它不問有沒有掉包，它問：|這條路最快能跑多快？最短的 RTT 是多少？",
      "這兩個數字一相乘，就是剛剛的水管容量。|它只想放這麼多。",
      ["實測，路口可以排 100 個。路寬的時候差很多：|變窄以前，CUBIC 的 RTT 在 200 毫秒上下，BBR 穩定後大約 113。|但是路突然變窄，兩個都衝到 900 毫秒。|換成只能排 20 個的路口，BBR 丟了 651 個，CUBIC 是 78 個。|所以它也不是標準答案，只是換了一種猜法。", 0.6],
      ["到這裡，寄多少的問題有了答案，雖然是猜的。|但還有一種等待，跟路寬不寬沒有關係。", 0.8],
    ]),
  },
  {
    id: "blocking",
    title: "一個掉了，全部都等",
    lines: lines("blocking", [
      "TCP 給程式一個很強的保證：|你讀到的資料，順序一定對，中間一定沒有缺。",
      "這個保證的代價是，前面缺一塊，後面到了的也不能給你。",
      "最前面的卡住，後面全部跟著等，這叫隊頭阻塞。",
      "我模擬了一段即時畫面。每 40 毫秒一格，|總共 250 格，路上丟掉其中 13 格。",
      "一條代表一格，越高代表越晚到。",
      "正常的格子，50 毫秒就到了。|掉了的那一格，要等到重寄，花了 190 毫秒。",
      ["但是你看它右邊的格子。它們沒有掉，也準時到了對方的電腦。|只是缺的那一格還沒補上，TCP 不能先交出去。", 0.5],
      "全部加起來，有 37 格明顯遲到，其中 24 格，自己根本沒掉。",
      "中間這一段連掉 5 格，最慢的晚了 351 毫秒，過了十幾格才恢復正常。",
      { key: "udp", say: "不是每種資料都需要這個保證。|另一套更簡單的規則叫 UDP，寄出去就不管了。" },
      "同樣掉這 13 格，換成 UDP。",
      "它沒有編號、沒有重寄、也不管順序。|掉的 13 格永遠不會來，其他的全部準時。",
      "視訊通話寧可選這一邊。|晚了 300 毫秒的畫面，補來也沒有用了。",
      ["但如果是網頁呢？缺一塊都不行，可是我也不想全部一起等。", 0.8],
    ]),
  },
  {
    id: "quic",
    title: "只讓掉的那一份等",
    lines: lines("quic", [
      "一個網頁有很多檔案：文字、版面、圖片。|有一種常見的做法叫 HTTP/2，讓它們共用一條 TCP 連線，輪流寄。",
      "對瀏覽器來說，這些是互不相干的檔案。|但 TCP 不知道，它只看到一長串資料。",
      "所以掉了一塊圖片，連版面也要跟著等。",
      "想改這件事，就要改 TCP。但 TCP 寫在作業系統裡面，|路上的設備也都認得它的樣子，很難改得動。",
      "QUIC 的做法是，在 UDP 上面，重新做一套可靠的寄送規則。",
      "編號、確認、重寄、猜路有多寬，前面講過的它全都有。|差別在於，它認得串流。",
      { key: "stream", say: "一條串流，就是一份自己排隊的資料。|文字一條，版面一條，圖片一條。" },
      "每條串流各自排序。一個封包掉了，|只有資料在那個封包裡的串流要等。",
      ["實測，5 條串流輪流寄，路上丟掉 3 塊。|共用一條 TCP 的時候，有 18 塊遲到，|其中 12 塊，是別條串流的。|換成 QUIC，只剩 6 塊遲到，別條串流一塊都沒有。", 0.6],
      "它還順手修掉了幾個舊問題。",
      "打招呼和加密，兩次握手併成一次，少掉一趟來回。",
      "重寄同一份資料的時候，封包會換一個新號碼，|所以不會搞不清楚，回來的確認是在說哪一次。",
      ["但它不是免費的。", 0.4],
      "同一條串流裡面，掉了還是要等。|所有串流也還是共用同一個猜出來的上限。",
      ["它沒有消除代價，只是讓不相干的人不用一起付。", 0.8],
    ]),
  },
  {
    id: "end",
    title: "你要在哪裡付",
    lines: lines("end", [
      "回頭看這四種代價。",
      "連線慢，看來回幾趟。重複使用連線，或把伺服器放近一點。",
      "路很寬但傳得慢，看視窗。它可能還沒長大，或者一直在掉包。",
      "沒有掉包，延遲卻變高，看隊伍。有人把路口塞滿了。",
      "平常很順，偶爾頓一下，看隊頭阻塞。|想想那些資料，真的需要排在一起嗎？",
      ["可靠從來不是免費的。|差別只在於，你選擇在哪裡付。", 1.5],
    ]),
  },
];

const RATE = 4.6; // characters a second, a calm pace for this kind of talk
// Digits and Latin words take about as long as half a Chinese character per letter.
const weight = (s: string) => [...s].reduce((n, c) => n + (/[，。：？、|（）]/.test(c) ? 0.9 : c === " " ? 0 : c.charCodeAt(0) < 256 ? 0.55 : 1), 0);

export type Cue = { id: string; from: number; to: number; text: string }; // frames, film time
export type Section = { id: string; title: string; from: number; to: number; at: Record<string, Cue> };

export const INTRO = OPENER_FRAMES; // title before the first chapter
const HEAD = 1.6; // seconds of chapter title before the first word

export const { sections, cues, total } = (() => {
  let t = INTRO;
  const cues: Cue[] = [];
  const sections: Section[] = SCRIPT.map((ch, k) => {
    const from = t;
    if (k > 0) t += HEAD * FPS;
    const at: Record<string, Cue> = {};
    for (const l of ch.lines) {
      const { say } = l;
      const take = (takes as Record<string, number>)[l.id];
      const len = Math.round((take ?? weight(say) / RATE) * FPS);
      const parts = say.split("|");
      const all = parts.reduce((n, p) => n + weight(p), 0);
      let done = 0;
      for (const p of parts) {
        const a = Math.round(t + (done / all) * len);
        done += weight(p);
        cues.push({ id: l.id, from: a, to: Math.round(t + (done / all) * len), text: p });
      }
      at[l.id] = { id: l.id, from: t, to: t + len, text: say };
      t += len + Math.round((l.gap ?? 0.25) * FPS);
    }
    return { id: ch.id, title: ch.title, from, to: t, at };
  });
  return { sections, cues, total: t };
})();
