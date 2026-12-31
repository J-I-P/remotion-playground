// The round trips he walks himself. The stopwatch and his feet read the same
// numbers, so the clock can only move while somebody is on the road.
import { ROAD_Y } from "./kit";
import { cueAt, lineAt, when } from "./script";

export type Lap = { a: number; b: number; from: number; to: number; y: number }; // frames, ms, road
const lap = (a: number, b: number, from: number, to: number, y = ROAD_Y): Lap => ({ a, b, from, to, y });

export const DNS_Y = 400; // the upper road, to the server that knows addresses

export const LAPS = {
  rules: lap(cueAt("rules-03", 1), lineAt("rules-03").to + 4, 0, 40),
  dns: lap(cueAt("dns-08", 0) + 6, lineAt("dns-08").to, 0, 42, DNS_Y),
  open: lap(cueAt("port-06", 1) - 14, lineAt("port-06").to - 10, 0, 41),
  shut: lap(when("port-07", 0) + 6, cueAt("port-07", 1) + 24, 0, 41),
  tcp: lap(lineAt("tcp-03").from + 10, lineAt("tcp-04").to - 6, 42, 83),
  key: lap(cueAt("key-22", 0) + 4, lineAt("key-22").to - 14, 83, 131),
  ask: lap(cueAt("data-02", 0) + 4, lineAt("data-02").to, 131, 172),
};
// Milliseconds on the clock at film frame f, and how far along the road he is
// (0 = home, 1 = the other end).
export const clock = (l: Lap, f: number) => l.from + (l.to - l.from) * Math.max(0, Math.min(1, (f - l.a) / (l.b - l.a)));
export const walked = (l: Lap, f: number) => {
  const t = Math.max(0, Math.min(1, (f - l.a) / (l.b - l.a)));
  return t < 0.5 ? t * 2 : 2 - t * 2;
};

// The replay in the last chapter: the first four steps again, one lap each.
const [r0, r1] = [lineAt("end-01").from + 20, lineAt("end-02").to];
export const REPLAY: Lap[] = [[0, 42], [42, 83], [83, 131], [131, 172]].map(([from, to], i) =>
  lap(Math.round(r0 + ((r1 - r0) * i) / 4), Math.round(r0 + ((r1 - r0) * (i + 1)) / 4), from, to),
);
export const ALL: Lap[] = [...Object.values(LAPS), ...REPLAY].sort((p, q) => p.a - q.a);
