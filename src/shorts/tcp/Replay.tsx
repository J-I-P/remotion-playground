// The Build it part this episode used to have. Not in the short any more: kept for a
// long film, and playable as "TcpShort-Replay" in the studio.
import { Sequence } from "remotion";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";

// Build it, one screen per step: [name, length in frames]. Offsets are cumulative.
const BUILD = [
  ["check", 110], // check 3000 (a hint only; server start-up is what counts)
  ["serve", 140], // terminal A: start the server
  ["dump", 140], // terminal B: start tcpdump
  ["curl", 110], // terminal C: curl
  ["packets", 200], // terminal B: the three packets
  ["stop", 90], // terminal A: stop the server
  ["refused", 180], // terminal C: curl again, refused
] as const;
const BUILD_AT = BUILD.reduce<Record<string, number>>((acc, [name, len], i) => {
  acc[name] = i === 0 ? 0 : acc[BUILD[i - 1][0]] + BUILD[i - 1][1];
  return acc;
}, {});
function BUILD_CAPTIONS(): Caption[] {
  const b = (name: string, len: number, text: string, off = 0, to = len): Caption => ({
    from: BUILD_AT[name] + off,
    to: BUILD_AT[name] + to,
    label: "// Build it",
    text,
  });
  return [
    b("check", 110, "先檢查 3000：沒查到監聽程式\n仍以伺服器啟動成功為準"),
    b("serve", 140, "終端機 A：在空目錄\n啟動本機的小伺服器"),
    b("dump", 140, "終端機 B：先開始抓封包\nLinux lo、macOS lo0"),
    b("curl", 110, "終端機 C：用 curl\n向本機服務要網頁"),
    b("packets", 200, "回到終端機 B\n抓到了三個封包"),
    b("stop", 90, "成功之後\n先停掉服務"),
    b("refused", 180, "停掉服務再試一次\n這次連線被拒", 0, 90),
    b("refused", 180, "curl (7) 只表示失敗\n不能單憑它判斷原因", 90, 180),
  ];
}

export const REPLAY = {
  len: 970,
  captions: [
    ...BUILD_CAPTIONS(),
  ] satisfies Caption[],
  sfx: [
    { file: "confirm.wav", at: BUILD_AT.packets + 70, volume: 0.45 },
    { file: "alert.wav", at: BUILD_AT.refused + 60, volume: 0.4 },
  ] satisfies Sfx[],
};

// ---------------------------------------------------------------------------
// Build it. The three packet lines and the curl (7) line were captured on Linux
// loopback (previous revision e5ce817) with
//   sudo tcpdump -i lo -n -c 3 'tcp port 3000'
// while `curl http://127.0.0.1:3000` talked to `python3 -m http.server 3000`,
// then curl again after the server was stopped. The setup lines (lsof, bind
// flag, "Serving...", the refused curl) were run again on macOS on 2026-12-28
// without tcpdump. Shown trimmed: timestamps, IP prefixes, TCP options and the
// URL after "port 3000" are dropped; `ack 1` is tcpdump's relative number.
// ---------------------------------------------------------------------------
// The demo runs in three terminals (A: server, B: tcpdump, C: curl). Terminal
// text is ASCII only: the mono font has no Chinese glyphs.
type Step = {
  cmd: string;
  output: string[];
  callouts: { line: number; at: number; tag: string; text: string }[];
};
const STEPS: Record<(typeof BUILD)[number][0], Step> = {
  check: {
    cmd: "$ lsof -nP -iTCP:3000 -sTCP:LISTEN",
    output: ["# no output: no listener seen,", "# but start-up success is what counts"],
    callouts: [
      { line: 0, at: 50, tag: "check", text: "先檢查 3000 有沒有監聽" },
      { line: 1, at: 80, tag: "hint", text: "沒查到只是參考，權限會影響" },
    ],
  },
  serve: {
    cmd: "$ mkdir demo && cd demo",
    output: ["$ python3 -m http.server 3000 --bind 127.0.0.1", "Serving HTTP on 127.0.0.1 port 3000 ..."],
    callouts: [
      { line: 0, at: 60, tag: "Term A", text: "在空目錄啟動服務" },
      { line: 1, at: 90, tag: "3000", text: "只綁本機，窗口 3000" },
    ],
  },
  dump: {
    cmd: "$ sudo tcpdump -i lo -n -c 3 'tcp port 3000'",
    output: ["# Linux: -i lo      macOS: -i lo0", "listening on lo ..."],
    callouts: [
      { line: 0, at: 60, tag: "Term B", text: "先開始抓封包" },
      { line: 0, at: 90, tag: "lo/lo0", text: "Linux 用 lo，macOS 用 lo0" },
    ],
  },
  curl: {
    cmd: "$ curl http://127.0.0.1:3000",
    output: ["<!DOCTYPE HTML>", "<html lang=\"en\"> ... (page trimmed)"],
    callouts: [
      { line: 0, at: 60, tag: "Term C", text: "第三個終端機發出請求" },
      { line: 1, at: 90, tag: "OK", text: "拿到網頁，連線成功" },
    ],
  },
  packets: {
    cmd: "$ sudo tcpdump -i lo -n -c 3 'tcp port 3000'",
    output: [
      "# Term B: captured while curl ran in Term C",
      "44840 > 3000: Flags [S], seq 370682858",
      "3000 > 44840: Flags [S.], seq 1591878715, ack 370682859",
      "44840 > 3000: Flags [.], ack 1",
    ],
    callouts: [
      { line: 1, at: 70, tag: "[S]", text: "第①個：電腦 → 窗口，「SYN」" },
      { line: 2, at: 115, tag: "[S.]", text: "第②個：窗口 → 電腦，「SYN-ACK」" },
      { line: 3, at: 160, tag: "[.]", text: "第③個：電腦 → 窗口，「ACK」" },
    ],
  },
  stop: {
    cmd: "$ ^C    # Term A",
    output: ["Keyboard interrupt received, exiting."],
    callouts: [{ line: 0, at: 50, tag: "Term A", text: "Ctrl+C 停掉服務" }],
  },
  refused: {
    cmd: "$ curl http://127.0.0.1:3000    # Term C, again",
    output: ["curl: (7) Failed to connect to 127.0.0.1 port 3000", "      after 0 ms: Could not connect to server"],
    callouts: [
      { line: 0, at: 60, tag: "stopped", text: "服務已停，本機連線被拒" },
      { line: 0, at: 100, tag: "(7)", text: "只表示連線失敗" },
    ],
  },
};


export const Replay: React.FC = () => (
  <>
    {BUILD.map(([name, len]) => (
      <Sequence key={name} from={BUILD_AT[name]} durationInFrames={len}>
        <TerminalCallouts
          duration={len}
          cmd={STEPS[name].cmd}
          output={STEPS[name].output}
          callouts={STEPS[name].callouts}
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
    ))}
  </>
);
