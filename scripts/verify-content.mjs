// Runs /verify.html in headless Chrome against a running dev server.
// Usage: npm run dev (in another terminal), then: npm run verify
import { chromium } from 'playwright';

const url = process.env.VERIFY_URL || 'http://localhost:5173/verify.html';
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined, executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.goto(url);
await page.waitForFunction(() => window.__verify, null, { timeout: 600000 });
const rows = await page.evaluate(() => window.__verify);
const bad = rows.filter((r) => !r.ok);
for (const r of bad) console.log(`✗ ${r.id}\n    ${r.problems.join('\n    ')}`);
console.log(`\n${rows.length} challenges checked, ${bad.length} with problems.`);
await browser.close();
process.exit(bad.length ? 1 : 0);
