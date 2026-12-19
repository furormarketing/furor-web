/* Genera assets/img/og.jpg (1200×630) a partir de tools/og/og.html.
   Uso: npm run og  (necesita Playwright con Chromium) */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(root, 'tools/og/og.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, 'assets/img/og.jpg'), type: 'jpeg', quality: 88 });
await browser.close();
console.log('OK → assets/img/og.jpg');
