// 由 run_experiment.py 啟動，在模擬網路裡用真的 Chromium 打開網頁。
// 每行輸入一個網址和「再開一次」的旗標，輸出 Navigation Timing 拆出的每一步（毫秒）。
const { chromium } = require("playwright");
const readline = require("readline");
const read = () => {
  const n = performance.getEntriesByType("navigation")[0];
  const tls = n.secureConnectionStart > 0;
  return {
    dns: n.domainLookupEnd - n.domainLookupStart,
    connect: (tls ? n.secureConnectionStart : n.connectEnd) - n.connectStart,
    tls: tls ? n.connectEnd - n.secureConnectionStart : 0,
    wait: n.responseStart - n.requestStart,
    download: n.responseEnd - n.responseStart,
    total: n.responseEnd - n.fetchStart,
    bytes: n.encodedBodySize, protocol: n.nextHopProtocol,
  };
};
(async () => {
  for await (const line of readline.createInterface({ input: process.stdin })) {
    const [url, again] = line.split(" ");
    // 每次都是全新的瀏覽器：沒有記住地址，也沒有開著的連線
    const browser = await chromium.launch({ args: ["--ignore-certificate-errors", "--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable"] });
    const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
    await page.goto(url);
    if (again === "1") await page.goto(url + "?again");
    const out = await page.evaluate(read);
    out.browser = browser.version();
    await browser.close();
    console.log(JSON.stringify(out));
  }
})();
