// Pictures of the application, of the Lighthouse reports and of the bundle maps, made from the saved results.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, RESULTS, ROOT, serve } from './lib.mjs';

const image = (name) => join(ROOT, `docs/img/${name}.png`);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });

const server = await serve('optimized');
await page.goto(server.url);
await page.locator('.table-body input').nth(2).click();
await page.screenshot({ path: image('app-students') });
await page.getByRole('link', { name: 'Analytics' }).click();
await page.getByText('Average GPA by attendance').waitFor();
await page.waitForTimeout(500);
await page.screenshot({ path: image('app-analytics') });
server.close();

for (const version of ['initial', 'optimized']) {
  await page.setViewportSize({ width: 1000, height: 760 });
  await page.goto(pathToFileURL(join(RESULTS, `lighthouse-${version}.html`)).href);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: image(`lighthouse-${version}`) });
  await page.setViewportSize({ width: 1440, height: 760 });
  await page.goto(pathToFileURL(join(RESULTS, `bundle-${version}.html`)).href);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: image(`bundle-${version}`) });
}
await browser.close();
