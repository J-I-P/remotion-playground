// The Build it part this episode used to have. Not in the short any more: kept for a
// long film, and playable as "DnsShort-Replay" in the studio.
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";

// ---------------------------------------------------------------------------
// Build it: the same chain, for real, in dig +trace (trimmed)
// ---------------------------------------------------------------------------
// Build it: real output from a Windows nslookup (the home router's name and
// address replaced with generic ones), then the same chain in dig +trace.
const CMD = "$ nslookup example.com";
const OUTPUT = [
  "Server:   router.home",
  "Address:  192.168.1.1",
  " ",
  "Non-authoritative answer:",
  "Name:     example.com",
  "Address:  104.20.23.154",
  " ",
  "$ dig +trace example.com      # Mac",
  ".            IN  NS  a.root-servers.net.",
  "com.         IN  NS  a.gtld-servers.net.",
  "example.com. IN  A   104.20.23.154",
];
const CALLOUTS = [
  { line: 0, at: 150, tag: "Server", text: "你的「查號台」（家裡路由器代問）" },
  { line: 3, at: 200, tag: "Non-auth", text: "由查號台代答（剛查的或筆記本）" },
  { line: 5, at: 250, tag: "Address", text: "這就是「門牌號碼」" },
  { line: 8, at: 320, tag: "NS", text: "一層一層問：根 → com" },
  { line: 10, at: 375, tag: "IN A", text: "DNS 主機給出「門牌號碼」" },
];

export const REPLAY = {
  len: 450,
  captions: [
    { from: 0, to: 140, label: "// Build it", text: "故事裡的 shop.example 是範例\n現實拿「example.com」試試" },
    { from: 140, to: 450, label: "// Build it", text: "Windows 輸入「nslookup」\nMac 輸入「dig +trace」" },
  ] satisfies Caption[],
  sfx: [
    { file: "confirm.wav", at: 250, volume: 0.45 },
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
      fontSize: 27,
      lineHeight: 1.55,
      pad: 26,
      padY: [24, 30],
      calloutTop: 1090,
      calloutGap: 16,
      calloutPadY: 20,
      tagWidth: 150,
      dimComments: false,
    }}
  />
);
