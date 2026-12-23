// Records the same three actions in React DevTools Profiler for each version and saves screenshots.
// The bundle is a production one with the profiling build of React.
// Usage: node measure/profile.mjs   (needs Chrome; see README)
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build as viteBuild } from 'vite';
import { build, launch, RESULTS, ROOT, serve } from './lib.mjs';

for (const version of ['initial', 'optimized']) build(version, { PROFILING: '1' });
await viteBuild({
  root: join(ROOT, 'measure/profiler'),
  configFile: false,
  base: '/__devtools/',
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' },
  build: { outDir: join(ROOT, 'dist/profiler'), emptyOutDir: true, target: 'esnext' },
});

const ACTIONS = {
  tick: (app) => app.locator('.table-body > :nth-child(5) input').click(),
  type: async (app, page) => {
    await app.focus('input[type=search]');
    await page.keyboard.press('a');
  },
};

mkdirSync(join(ROOT, 'docs/img'), { recursive: true });
const results = {};
const browser = await launch();

for (const version of ['initial', 'optimized']) {
  const folder = join(ROOT, `dist/${version}-profiling`);
  cpSync(join(ROOT, 'dist/profiler'), join(folder, '__devtools'), { recursive: true });
  const index = join(folder, 'index.html');
  writeFileSync(index, readFileSync(index, 'utf8').replace('<head>', '<head><script>parent.attachDevTools?.(window)</script>'));

  const server = await serve(`${version}-profiling`);
  const page = await browser.newPage({ viewport: { width: 1440, height: 1420 }, deviceScaleFactor: 1.5 });
  page.on('pageerror', (error) => console.log(version, 'page error:', error.message));
  await page.goto(`${server.url}/__devtools/index.html`);
  const app = page.frames().find((frame) => frame.parentFrame());
  await app.waitForSelector('.table-body input', { timeout: 120_000 });
  const devtools = page.locator('#devtools');
  await devtools.getByText('Profiler', { exact: true }).click();
  const record = devtools.locator('[data-testname=ProfilerToggleButton]');
  const save = devtools.locator('[data-testname=ProfilerToggleButton] ~ button').nth(2);
  results[version] = {};

  for (const [name, act] of Object.entries(ACTIONS)) {
    await record.click();
    await page.waitForTimeout(500);
    await act(app, page);
    await page.waitForTimeout(3000);
    await record.click();
    await page.waitForTimeout(1500);

    const [download] = await Promise.all([page.waitForEvent('download'), save.click()]);
    const { dataForRoots } = JSON.parse(readFileSync(await download.path(), 'utf8'));
    const commits = dataForRoots.flatMap((root) => root.commitData);
    results[version][name] = {
      commits: commits.length,
      renderMs: Math.round(commits.reduce((sum, commit) => sum + commit.duration, 0) * 10) / 10,
      componentsRendered: commits.reduce((sum, commit) => sum + commit.fiberActualDurations.length, 0),
    };
    await devtools.screenshot({ path: join(ROOT, `docs/img/profiler-${version}-${name}.png`) });
    await devtools.getByText('Ranked', { exact: true }).click();
    await page.waitForTimeout(500);
    await devtools.screenshot({ path: join(ROOT, `docs/img/profiler-${version}-${name}-ranked.png`) });
    await devtools.getByText('Flamegraph', { exact: true }).click();
  }
  console.log(version, results[version]);
  await page.close();
  server.close();
}
await browser.close();
writeFileSync(join(RESULTS, 'profiler.json'), `${JSON.stringify(results, null, 2)}\n`);
