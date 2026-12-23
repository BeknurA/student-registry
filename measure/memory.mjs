// Memory of the page's process after loading and after 20 letters typed one by one (Linux only: reads it with ps).
// `data` still shows all rows but shares one date formatter, which tells the two causes apart.
// Run measure/interactions.mjs first: it makes the builds.
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, RESULTS, serve } from './lib.mjs';

function rendererMb() {
  const lines = execSync('ps -eo rss,args').toString().split('\n').filter((line) => line.includes('--type=renderer') && !line.includes('ps -eo'));
  return Math.round(Math.max(...lines.map((line) => parseInt(line, 10))) / 1024);
}

const results = {};
for (const version of ['initial', 'data', 'optimized']) {
  const server = await serve(version);
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(server.url);
  await page.waitForSelector('.table-body input', { timeout: 60_000 });
  await page.waitForTimeout(1000);
  const loaded = rendererMb();
  await page.focus('input[type=search]');
  for (let i = 0; i < 20; i += 1) {
    await page.keyboard.press(i % 2 ? 'Backspace' : 'a');
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))));
  }
  results[version] = { loadedMb: loaded, afterTypingMb: rendererMb() };
  console.log(version, results[version]);
  await browser.close();
  server.close();
}
writeFileSync(join(RESULTS, 'memory.json'), `${JSON.stringify(results, null, 2)}\n`);
