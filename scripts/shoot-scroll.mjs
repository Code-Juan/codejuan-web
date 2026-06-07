//viewport screenshot after scrolling, to inspect the mascot companion mid-action
//usage: node scripts/shoot-scroll.mjs <url> <outfile> <scrollY> [settleMs]
import { chromium } from 'playwright';

const [url, outfile, scrollTo = '0', settle = '900'] = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
//scroll in steps so the companion walks/climbs like a real user session
const target = Number(scrollTo);
for (let i = 1; i <= 8; i++) {
  await page.evaluate((y) => scrollTo(0, y), (target * i) / 8);
  await page.waitForTimeout(90);
}
await page.waitForTimeout(Number(settle));
await page.screenshot({ path: outfile });
await browser.close();
console.log('saved', outfile);
