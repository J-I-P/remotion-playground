// Numbers from docs/evidence/WhoSeesLong/result.json.
export const RUNS = 15;
export const GUESS = { tries: 300, right: { ten: 251, hundred: 176, thousand: 32, padded: 31 } } as const;
export const percent = (n: number) => Math.round((n / GUESS.tries) * 100);
// The ten pages of the first game, in bytes (random.Random(7) in run_experiment.py).
export const PAGES = [48893, 90332, 50072, 46632, 28512, 50587, 146040, 84239, 137531, 73220];
// The one-way sum: start at 1, double 734211 times, wrap at 1000003.
export const ONE_WAY = { wrap: 1000003, times: 734211, short: 26 } as const;
export const ECH_SHARE = 15.6; // percent of responding sites among the top million, July 2025
