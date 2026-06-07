//capture full-page screenshots of the local preview with reveal animations forced visible
//usage: node scripts/shoot.mjs <url> <outfile> [width] [height] [theme]
import { chromium } from 'playwright';

const [url, outfile, width = '1440', height = '900', theme = ''] = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } });
await page.goto(url, { waitUntil: 'networkidle' });
if (theme === 'light') {
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
}
await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible')));
await page.waitForTimeout(700);
await page.screenshot({ path: outfile, fullPage: true });
await browser.close();
console.log('saved', outfile);
