// Records one typed letter as a trace of Chrome's Performance panel and opens the trace in that panel.
// Run measure/profile.mjs first: it builds the readable bundles that are profiled here.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, ROOT, serve } from './lib.mjs';

const CATEGORIES = ['-*', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'disabled-by-default-v8.cpu_profiler', 'blink.user_timing', 'latencyInfo', 'loading', 'toplevel', 'v8.execute'];
const PORT = 9333;

mkdirSync(join(ROOT, 'measure/.tmp'), { recursive: true });
const browser = await launch({ args: [`--remote-debugging-port=${PORT}`] });

for (const version of ['initial', 'optimized']) {
  const server = await serve(`${version}-profiling`);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(server.url);
  await page.waitForSelector('.table-body input', { timeout: 60_000 });
  await page.focus('input[type=search]');
  await page.waitForTimeout(1500);
  const trace = join(ROOT, `measure/.tmp/trace-${version}.json`);
  await browser.startTracing(page, { screenshots: true, categories: CATEGORIES });
  await page.waitForTimeout(300);
  await page.keyboard.press('a');
  await page.waitForTimeout(1500);
  writeFileSync(trace, await browser.stopTracing());
  await page.close();
  server.close();

  const panel = await browser.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 1.5 });
  await panel.goto(`http://127.0.0.1:${PORT}/devtools/devtools_app.html?panel=timeline`);
  const [chooser] = await Promise.all([panel.waitForEvent('filechooser'), panel.locator('[aria-label*="Load trace"], [aria-label*="Load profile"]').first().click()]);
  await chooser.setFiles(trace);
  await panel.waitForTimeout(6000);
  await panel.keyboard.press('Escape'); // Closes the list of shortcuts shown on the first visit.
  await panel.waitForTimeout(500);
  const closeConsole = panel.getByRole('button', { name: 'Close drawer' });
  if (await closeConsole.isVisible()) await closeConsole.click();
  await panel.getByRole('tab', { name: 'Bottom-up' }).click({ force: true, timeout: 5000 }).catch(() => undefined);
  await panel.waitForTimeout(1500);
  await panel.screenshot({ path: join(ROOT, `docs/img/chrome-${version}.png`) });
  await panel.close();
}
await browser.close();
