// Runs Lighthouse five times for each version and keeps the median values and one full report.
// Usage: node measure/loading.mjs   (needs Chrome; see README)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { build, median, RESULTS, serve } from './lib.mjs';

const RUNS = 5;
// A desktop screen, 10 Mbit/s and 40 ms of latency, applied by the browser and not estimated by Lighthouse.
// The mobile preset (CPU x4) is no use here: the initial version stays busy so long that Lighthouse gives up.
const SETTINGS = {
  extends: 'lighthouse:default',
  settings: {
    formFactor: 'desktop',
    screenEmulation: { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false },
    onlyCategories: ['performance'],
    maxWaitForLoad: 90_000,
    throttlingMethod: 'devtools',
    throttling: { requestLatencyMs: 40, downloadThroughputKbps: 10_240, uploadThroughputKbps: 10_240, cpuSlowdownMultiplier: 1 },
  },
};
const METRICS = {
  fcpMs: 'first-contentful-paint',
  lcpMs: 'largest-contentful-paint',
  tbtMs: 'total-blocking-time',
  speedIndexMs: 'speed-index',
  ttiMs: 'interactive',
};

const results = { conditions: 'desktop, 10 Mbit/s, 40 ms latency, no CPU slowdown', runs: RUNS, versions: {} };

// `virtual` has the virtual list but one large bundle, so it separates the two causes of a slow start.
for (const version of ['initial', 'virtual', 'optimized']) {
  build(version, version === 'virtual' ? {} : { REPORT: '1' });
  const server = await serve(version);
  const reports = [];

  for (let i = 0; i < RUNS; i += 1) {
    const chrome = await chromeLauncher.launch({ chromePath: process.env.CHROME_PATH, chromeFlags: ['--headless=new', '--no-sandbox'] });
    reports.push(await lighthouse(server.url, { port: chrome.port, output: 'html' }, SETTINGS));
    try {
      chrome.kill();
    } catch (error) {
      // Windows may still hold the temporary profile when it is deleted. The report is already complete.
      if (error.code !== 'EPERM' && error.code !== 'EBUSY') throw error;
    }
  }
  server.close();

  const { lhr } = reports[0];
  const scripts = lhr.audits['network-requests'].details.items.filter((item) => item.resourceType === 'Script');
  results.lighthouse = lhr.lighthouseVersion;
  results.versions[version] = {
    score: median(reports.map((run) => Math.round(run.lhr.categories.performance.score * 100))),
    ...Object.fromEntries(Object.entries(METRICS).map(([name, id]) => [name, Math.round(median(reports.map((run) => run.lhr.audits[id].numericValue)))])),
    scriptKb: Math.round(scripts.reduce((sum, item) => sum + item.transferSize, 0) / 1000),
    unusedScriptKb: Math.round((lhr.audits['unused-javascript']?.details?.overallSavingsBytes ?? 0) / 1000),
  };
  console.log(version, results.versions[version]);

  if (version === 'virtual') continue;
  const blocking = reports.map((run) => run.lhr.audits[METRICS.tbtMs].numericValue);
  const typical = reports[blocking.indexOf(median(blocking))];
  writeFileSync(join(RESULTS, `lighthouse-${version}.html`), typical.report);
}

writeFileSync(join(RESULTS, 'loading.json'), `${JSON.stringify(results, null, 2)}\n`);
