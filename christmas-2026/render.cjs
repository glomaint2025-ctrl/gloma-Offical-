// Renders every NN-*.html in this folder to a 1080x1080 (2x = 2160px) PNG.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const dir = __dirname;
  const only = process.argv[2];
  const files = fs.readdirSync(dir).filter(f => /^\d\d-.*\.html$/.test(f) && (!only || f.startsWith(only)));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: Number(process.env.SCALE || 2) });
  fs.mkdirSync(path.join(dir, 'png'), { recursive: true });
  for (const f of files) {
    await page.goto('file://' + path.join(dir, f), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const out = path.join(dir, 'png', f.replace('.html', '.png'));
    await page.screenshot({ path: out });
    console.log('rendered', out);
  }
  await browser.close();
})();
