import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 1600 } })).newPage();
const verbose = process.env.V;
for (const slug of process.argv.slice(2)) {
  try {
  await page.goto(`http://localhost:4100/docs/${slug}/`, { timeout: 120000 });
  await page.waitForSelector('[data-slot="preview-panel"]', { timeout: 120000 });
  await page.waitForTimeout(1500);
  const info = await page.evaluate((verbose) => {
    const r = (el) => { const b = el.getBoundingClientRect(); return `${Math.round(b.width)}x${Math.round(b.height)}`; };
    return [...document.querySelectorAll('[data-slot="preview-panel"]')].map((p, i) => {
      let title = ''; let n = p;
      for (let k = 0; k < 6 && n && !title; k++) { let s = n.previousElementSibling; while (s && !title) { const h = s.matches('h2,h3,h4') ? s : s.querySelector?.('h2,h3,h4'); if (h) title = h.textContent; s = s.previousElementSibling; } n = n.parentElement; }
      const buttons = [...p.querySelectorAll('button,[role=button],[role=combobox],[role=radio],input,textarea')].slice(0, 16).map((b) => `${b.tagName.toLowerCase()}:${(b.getAttribute('aria-label') || b.textContent.trim() || b.getAttribute('placeholder') || '').slice(0, 26)}`);
      const chain = []; if (verbose) { let c = p; for (let k = 0; k < 4 && c; k++) { chain.push(`${c.tagName}.${String(c.className).slice(0, 60)} ${r(c)} ${[...c.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(' ')} ov=${getComputedStyle(c).overflow}`); c = c.firstElementChild; } }
      return `#${i} "${title}" ${r(p)} scroll=${p.scrollHeight}/${p.clientHeight} ov=${getComputedStyle(p).overflow}\n     ${buttons.join(' | ')}${verbose ? '\n     ' + chain.join('\n      > ') : ''}`;
    });
  }, verbose);
  console.log('=== ' + slug + '\n  ' + info.join('\n  '));
  } catch (e) { console.log('=== ' + slug + ' ERR ' + e.message.slice(0, 100)); }
}
await browser.close();
