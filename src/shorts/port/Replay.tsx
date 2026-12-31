// The Build it part this episode used to have. Not in the short any more: kept for a
// long film, and playable as "PortShort-Replay" in the studio.
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";

// ---------------------------------------------------------------------------
// Build it: curl shows the port, an empty window refuses, npm run dev takes
// a window (Next.js-style dev server messages).
// ---------------------------------------------------------------------------
const CMD = "$ curl -v https://example.com";
const OUTPUT = [
  "*   Trying 104.20.23.154:443...",
  "* Connected to example.com (104.20.23.154) port 443",
  " ",
  "$ curl http://localhost:3000",
  "curl: (7) Failed to connect to localhost port 3000",
  "      after 0 ms: Couldn't connect to server",
  " ",
  "$ npm run dev            # sample: Next.js-style",
  "  - Local:   http://localhost:3000",
  "$ npm run dev            # sample: 2nd project",
  "  ⚠ Port 3000 is in use, trying 3001 instead.",
];
const CALLOUTS = [
  { line: 1, at: 160, tag: "port 443", text: "沒寫 port，https 自動走「443」" },
  { line: 4, at: 230, tag: "(7)", text: "連線失敗，可能沒人在監聽" },
  { line: 8, at: 300, tag: "Local", text: "示意：這個專案坐 3000 號窗口" },
  { line: 10, at: 370, tag: "in use", text: "示意：工具發現被占用，改試 3001" },
];

export const REPLAY = {
  len: 470,
  captions: [
    { from: 0, to: 150, label: "// Build it", text: "打開終端機試試看\n（先確認 3000 沒被占用）" },
    { from: 150, to: 470, label: "// Build it", text: "Windows PowerShell\n請打「curl.exe」" },
  ] satisfies Caption[],
  sfx: [
    { file: "confirm.wav", at: 160, volume: 0.45 },
  ] satisfies Sfx[],
};

export const Replay: React.FC = () => (
  <TerminalCallouts
    duration={REPLAY.len}
    cmd={CMD}
    output={OUTPUT}
    callouts={CALLOUTS}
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
);
