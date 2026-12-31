// Medians of 15 runs, in ms, from docs/evidence/PageLoadLong/result.json.
// Each step is where it ends on the stopwatch; the last one is the whole load.
export const STEPS = [
  { name: "查地址", from: 0, to: 42 },
  { name: "確認", from: 42, to: 83 },
  { name: "做鑰匙", from: 83, to: 131 },
  { name: "開口要", from: 131, to: 172 },
  { name: "收網頁", from: 172, to: 266 },
] as const;
export const MS = {
  base: 266, wide: 265, near: 83, again: 68, http: 222, lossMiddle: 272, lossLast: 550,
  big: 1082, bigWide: 467, bigNear: 892,
} as const;
