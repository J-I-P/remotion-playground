// What every narrated landscape film shares: turning a script into subtitles
// and scene times, and the frame around the chapters. A film passes its own
// script in; see src/long/whosees/script.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Logo } from "../brand/Logo";
import { COLORS, FONTS } from "../brand/tokens";
import { fade } from "../story/anim";
import { BAR, OPENER_FRAMES } from "./opener";
import { BLUE, ems, ORANGE, T } from "./upload/kit";

const FPS = 30;
const RATE = 4.6; // characters a second, a calm pace for this kind of talk
const HEAD = 1.6; // seconds of chapter title before the first word
// Digits and Latin letters take about half as long as a Chinese character.
const weight = (s: string) => [...s].reduce((n, c) => n + (/[，。：？、「」]/.test(c) ? 0.9 : c === " " ? 0 : c.charCodeAt(0) < 256 ? 0.55 : 1), 0);

type Line = { id: string; say: string; gap?: number }; // gap: silence after it, in seconds
export type Chapter = { id: string; title: string; lines: Line[] };
export type Cue = { id: string; from: number; to: number; text: string }; // frames, film time
export type Section = { id: string; title: string; from: number; to: number };

export const chapter = (id: string, title: string, rows: (string | [string, number])[]): Chapter => ({
  id, title,
  lines: rows.map((r, i) => {
    const [say, gap] = typeof r === "string" ? [r, undefined] : r;
    return { id: `${id}-${String(i + 1).padStart(2, "0")}`, say, gap };
  }),
});

// The first chapter plays before the opener.
export const timeline = (script: Chapter[], takes: Record<string, number>) => {
  let t = 0;
  const cues: Cue[] = [];
  const at: Record<string, Cue> = {};
  const sections: Section[] = script.map((ch, k) => {
    const from = t;
    t += Math.round((k === 0 ? 1.2 : ch.title ? HEAD : 0.4) * FPS);
    for (const l of ch.lines) {
      const parts = l.say.split("|");
      const all = parts.reduce((n, p) => n + weight(p), 0);
      const len = Math.round((takes[l.id] ?? all / RATE) * FPS);
      let done = 0;
      for (const p of parts) {
        const a = Math.round(t + (done / all) * len);
        done += weight(p);
        cues.push({ id: l.id, from: a, to: Math.round(t + (done / all) * len), text: p.trim() });
      }
      at[l.id] = { id: l.id, from: t, to: t + len, text: l.say };
      t += len + Math.round((l.gap ?? 0.25) * FPS);
    }
    const to = t;
    if (k === 0) t += OPENER_FRAMES;
    return { id: ch.id, title: ch.title, from, to };
  });
  const lineAt = (id: string) => {
    if (!at[id]) throw new Error(`No line ${id}`);
    return at[id];
  };
  // Film frame at a share of a line, or where one of its subtitles starts.
  const when = (id: string, share = 0) => Math.round(lineAt(id).from + share * (lineAt(id).to - lineAt(id).from));
  const cueAt = (id: string, k: number) => {
    const c = cues.filter((x) => x.id === id)[k];
    if (!c) throw new Error(`${id} has no subtitle ${k}`);
    return c.from;
  };
  return { sections, cues, total: t, OPENER_AT: sections[0].to, FILM_AT: sections[1].from, lineAt, when, cueAt };
};
export type Film = ReturnType<typeof timeline>;

// Where we are inside a chapter: `on(3)` is the frame its third line starts,
// `part(3, 1)` the frame that line's second subtitle starts.
export const chapterClock = (film: Film) => (id: string) => {
  const f = useCurrentFrame(); // inside the chapter's own Sequence
  const s = film.sections.find((x) => x.id === id);
  if (!s) throw new Error(`No chapter ${id}`);
  const name = (n: number) => `${id}-${String(n).padStart(2, "0")}`;
  return {
    f,
    on: (n: number, share = 0) => film.when(name(n), share) - s.from,
    part: (n: number, k: number) => film.cueAt(name(n), k) - s.from,
    off: (n: number) => film.lineAt(name(n)).to - s.from,
    len: s.to - s.from,
  };
};

// Logo, progress bar, chapter name, subtitles, and the word in use.
// terms: [line it starts on, line it ends on, word, meaning]
export type Term = [string, string, string, string];
export const Chrome: React.FC<{ film: Film; terms: Term[] }> = ({ film: { sections, cues, total, FILM_AT, lineAt }, terms }) => {
  const f = useCurrentFrame();
  const now = sections.find((s) => f >= s.from && f < s.to);
  const cue = cues.find((c, i) => f >= c.from && f < Math.min(c.to + 6, cues[i + 1]?.from ?? Infinity));
  const term = terms.map(([a, b, word, means]) => ({ from: lineAt(a).from, to: lineAt(b).to, word, means })).find((x) => f >= x.from && f < x.to);
  return (
    <AbsoluteFill style={{ opacity: 1 - fade(f, total - 20, total) }}>
      {f >= FILM_AT && (
        <>
          <div style={{ position: "absolute", left: 80, top: 44 }}>
            <Logo variant="horizontal" height={50} />
          </div>
          <div style={{ position: "absolute", right: 1920 - BAR.right, top: BAR.y, display: "flex", gap: BAR.gap }}>
            {sections.map((s) => (
              <div key={s.id} style={{ width: (BAR.w * (s.to - s.from)) / total, height: BAR.h, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
                <div style={{ width: `${100 * fade(f, s.from, s.to)}%`, height: "100%", backgroundColor: ORANGE }} />
              </div>
            ))}
          </div>
          {now?.title && f > now.from + 50 && <T x={1840} y={80} size={28} align="right" color={BLUE}>{now.title}</T>}
        </>
      )}
      {cue && cue !== cues[cues.length - 1] && ( // the last line is the closing card itself
        <div style={{ position: "absolute", left: 240, width: 1440, top: 940, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: Math.min(46, 1420 / ems(cue.text)), lineHeight: "80px", color: COLORS.fg, whiteSpace: "nowrap" }}>{cue.text}</div>
      )}
      {term && (
        <div style={{ position: "absolute", left: 380, top: 44, opacity: Math.min(fade(f, term.from, term.from + 8), 1 - fade(f, term.to - 8, term.to)) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, height: 50, padding: "0 20px", borderRadius: 25, backgroundColor: COLORS.surface, whiteSpace: "nowrap", fontFamily: FONTS.body, fontSize: 28, fontWeight: 700 }}>
            <span style={{ color: ORANGE }}>{term.word}</span>
            <span style={{ color: BLUE }}>{term.means}</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
