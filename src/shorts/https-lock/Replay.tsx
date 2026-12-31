// The Build it part this episode used to have. Not in the short any more: kept for a
// long film, and playable as "HttpsLockShort-Replay" in the studio.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";

export const REPLAY = {
  len: 330,
  captions: [
    { from: 0, to: 130, label: "// Build it", text: "自己試試，在終端機輸入\ncurl -v https://example.com" },
    { from: 130, to: 330, label: "// Build it", text: "看這次連線用哪個「TLS 版本」\n憑證有沒有「驗證通過」" },
  ] satisfies Caption[],
  sfx: [
    { file: "confirm.wav", at: 260, volume: 0.45 },
  ] satisfies Sfx[],
};

// ---------------------------------------------------------------------------
// Build it: the same story in curl -v output
// ---------------------------------------------------------------------------
// The story above is the classic TLS 1.2 RSA key exchange. This part only
// looks at a real connection: which TLS version it used and whether the
// certificate checked out. It does not try to force RSA: --tls-max only caps
// the version, and nothing in this output (cipher, certificate type, verify
// ok) tells you which key exchange was used.
//
// OUTPUT is trimmed from a real run (curl 8.7.1, macOS 26.7, 2026-12-21);
// it differs by machine and server, so the scene says so on screen. The
// "(304)" is how this curl build prints TLS 1.3 (version 0x0304).
const CMD = "$ curl -v https://example.com";
// The handshake lines in between are left out ("* …") so the rest can be
// set larger on a phone.
const OUTPUT = [
  "* Connected to example.com (104.20.23.154) port 443",
  "* …",
  "* SSL connection using TLSv1.3 / AEAD-CHACHA20-POLY1305-SHA256",
  "*  subject: CN=example.com",
  '*  subjectAltName: host "example.com" matched cert\'s "example.com"',
  "*  SSL certificate verify ok.",
  "< HTTP/2 200",
];
// The longest line (64 characters) fits at 24px with a little room:
// 64 × 14.4px = 922px of the 972px inside the terminal. Below it, the highlighted line again at a
// size a phone can read (LineLoupe), then the note and the callouts.
const TERMINAL_LAYOUT = { fontSize: 24, lineHeight: 1.6, inset: 30, pad: 24, calloutTop: 1100 };
// Which output line each callout points at, and when it appears.
const CALLOUTS = [
  { line: 2, at: 130, tag: "TLSv1.3", text: "這次連線的「版本」與加密套件" },
  { line: 4, at: 195, tag: "matched", text: "憑證上的網域「對得上」網址" },
  { line: 5, at: 260, tag: "verify ok", text: "這次連線的憑證「驗證通過」" },
];

// Under the terminal: this is one real run, not the only possible output.
const OutputNote: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 1040,
        left: 70,
        right: 70,
        opacity: fade(f, 120, 130) * (1 - fade(f, REPLAY.len - 10, REPLAY.len)),
        fontFamily: FONTS.body,
        fontSize: 28,
        color: COLORS.muted,
      }}
    >
      ※ 實測輸出節錄，內容依環境而異
    </div>
  );
};

// The line the current callout points at, repeated large enough to read on
// a phone. Wraps instead of cutting the line off.
const LineLoupe: React.FC = () => {
  const f = useCurrentFrame();
  const current = [...CALLOUTS].reverse().find((c) => f >= c.at);
  if (!current) return null;
  const sinceSwitch = f - current.at;
  return (
    <div
      style={{
        position: "absolute",
        top: 905,
        left: 30,
        right: 30,
        opacity: Math.min(fade(sinceSwitch, 0, 8), 1 - fade(f, REPLAY.len - 10, REPLAY.len)),
        padding: "16px 24px 16px 18px",
        borderLeft: `6px solid ${COLORS.accent}`,
        borderRadius: 12,
        backgroundColor: "rgba(255,106,0,0.14)",
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 30,
        lineHeight: 1.4,
        color: COLORS.fg,
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
      }}
    >
      {OUTPUT[current.line]}
    </div>
  );
};

export const Replay: React.FC = () => (
  <>
    <TerminalCallouts duration={REPLAY.len} cmd={CMD} output={OUTPUT} callouts={CALLOUTS} layout={TERMINAL_LAYOUT} />
    <OutputNote />
    <LineLoupe />
  </>
);
