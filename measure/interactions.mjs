// Measures how long the page takes to answer an action: from the input event to the first frame after it.
// Usage: node measure/interactions.mjs   (needs Chrome; see README)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, launch, median, RESULTS, serve } from './lib.mjs';

const REPEATS = 10;
const VERSIONS = ['initial', 'data', 'memo', 'virtual', 'optimized'];

// Plain selectors and mouse coordinates: role queries walk the whole table and would add their own load.
async function clickOn(page, selector) {
  const { x, y } = await page.evaluate((css) => {
    const box = document.querySelector(css).getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }, selector);
  await page.mouse.click(x, y);
}

const SEARCH = 'input[type=search]';
const FIFTH_BOX = '.table-body > :nth-child(5) input';
const NAME_HEAD = '.head > :nth-child(2) button';
const GPA_HEAD = '.head > :nth-child(6) button';

const ACTIONS = {
  type: { event: 'keydown', before: (page) => page.focus(SEARCH), act: (page) => page.keyboard.press('a'), reset: (page) => page.keyboard.press('Backspace') },
  tick: { event: 'click', act: (page) => clickOn(page, FIFTH_BOX), reset: (page) => clickOn(page, FIFTH_BOX) },
  sort: { event: 'click', act: (page) => clickOn(page, GPA_HEAD), reset: (page) => clickOn(page, NAME_HEAD) },
};

async function open(browser, url, rows) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${url}/?rows=${rows}`);
  await page.waitForSelector('.table-body input', { timeout: 120_000 });
  await page.evaluate(() => {
    window.measureNext = (type) => {
      window.lastDelay = new Promise((done) => {
        addEventListener(type, (event) => {
          requestAnimationFrame(() => {
            // A message is handled after the frame has been laid out and painted.
            const { port1, port2 } = new MessageChannel();
            port1.onmessage = () => done(performance.now() - event.timeStamp);
            port2.postMessage(null);
          });
        }, { capture: true, once: true });
      });
    };
  });
  const cdp = await page.context().newCDPSession(page);
  return { page, cdp };
}

async function delays(page, cdp, { event, act, before, reset }) {
  const samples = [];
  for (let i = 0; i <= REPEATS; i += 1) {
    await before?.(page);
    // The initial version leaves hundreds of megabytes behind; without this it crashes in the middle of a run.
    await cdp.send('HeapProfiler.collectGarbage');
    await page.waitForTimeout(100);
    await page.evaluate((type) => window.measureNext(type), event);
    await act(page);
    samples.push(await page.evaluate(() => window.lastDelay));
    await reset(page);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))));
  }
  return samples.slice(1); // The first run compiles the code and is dropped.
}

/** Main-thread work during two seconds of scrolling with the wheel. */
async function scrollWork(page, cdp) {
  const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]));
  await cdp.send('Performance.enable');
  await page.mouse.move(700, 600);
  const start = await read();
  for (let i = 0; i < 40; i += 1) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(50);
  }
  const end = await read();
  return (end.ScriptDuration - start.ScriptDuration) * 1000;
}

async function memory(page, cdp) {
  await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('Performance.enable');
  const { metrics } = await cdp.send('Performance.getMetrics');
  return {
    heapMb: metrics.find(({ name }) => name === 'JSHeapUsedSize').value / 1024 / 1024,
    elements: await page.evaluate(() => document.querySelectorAll('*').length),
  };
}

const results = { repeats: REPEATS, versions: {}, sizes: {} };
const round = (value) => Math.round(value * 10) / 10;
const browser = await launch();
results.browser = browser.version();

for (const version of VERSIONS) {
  build(version);
  const server = await serve(version);
  const { page, cdp } = await open(browser, server.url, 5000);
  const entry = await memory(page, cdp);
  for (const [name, action] of Object.entries(ACTIONS)) {
    const samples = await delays(page, cdp, action);
    entry[name] = { median: round(median(samples)), min: round(Math.min(...samples)), max: round(Math.max(...samples)) };
  }
  entry.scrollScriptMs = round(await scrollWork(page, cdp));
  entry.heapMb = round(entry.heapMb);
  results.versions[version] = entry;
  console.log(version, JSON.stringify(entry));
  await page.close();

  if (version === 'initial' || version === 'optimized') {
    results.sizes[version] = { 5000: { type: entry.type.median, tick: entry.tick.median } };
    for (const rows of [2000, 10000]) {
      const other = await open(browser, server.url, rows);
      results.sizes[version][rows] = {
        type: round(median(await delays(other.page, other.cdp, ACTIONS.type))),
        tick: round(median(await delays(other.page, other.cdp, ACTIONS.tick))),
      };
      await other.page.close();
    }
    console.log(version, JSON.stringify(results.sizes[version]));
  }
  server.close();
}

await browser.close();
writeFileSync(join(RESULTS, 'interactions.json'), `${JSON.stringify(results, null, 2)}\n`);
