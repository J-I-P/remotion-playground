// 由 run_experiment.py 啟動：在指定的 network namespace 裡，用真的 Chromium 上網。
// 每行輸入一個 JSON：{dir, steps, ignore, phone, keylog}，做完輸出一行結果。
// dir 是瀏覽器的資料夾；同一個 dir 代表同一個人的同一個瀏覽器。
const { chromium, devices } = require("playwright");
const readline = require("readline");
const fs = require("fs");
(async () => {
  for await (const line of readline.createInterface({ input: process.stdin })) {
    const c = JSON.parse(line);
    fs.mkdirSync(c.dir, { recursive: true });
    const args = ["--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable", "--disable-background-networking", "--disable-quic"];
    if (c.ignore) args.push("--ignore-certificate-errors");
    if (c.keylog) args.push(`--ssl-key-log-file=${c.keylog}`);
    const ctx = await chromium.launchPersistentContext(c.dir, { channel: "chromium", chromiumSandbox: false, args, ...(c.phone ? { userAgent: devices["Pixel 7"].userAgent } : {}) });
    const page = ctx.pages()[0] ?? (await ctx.newPage());
    const res = { version: ctx.browser()?.version() ?? (await page.evaluate(() => navigator.userAgent)), status: [] };
    try {
      for (const s of c.steps) {
        if (s.url) res.status.push((await page.goto(s.url, { timeout: 15000 })).status());
        else {
          await page.fill("[name=password]", s.password);
          await page.fill("[name=note]", s.note ?? "");
          const [r] = await Promise.all([page.waitForNavigation({ timeout: 15000 }), page.click("button")]);
          res.status.push(r.status());
        }
      }
    } catch (e) {
      res.error = /net::(\S+)/.exec(String(e))?.[1] ?? String(e).slice(0, 200);
    }
    await ctx.close();
    console.log(JSON.stringify(res));
  }
})();
