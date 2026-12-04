import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 1600 } })).newPage();
for (const slug of process.argv.slice(2)) {
  try {
  await page.goto(`https://www.affectui.com/components/${slug}`, { waitUntil: 'networkidle', timeout: 45000 });
  const info = await page.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return `${Math.round(b.width)}x${Math.round(b.height)}`; };
    const stages = [...document.querySelectorAll('.stage')].map((s) => {
      const look = s.querySelector('.stage__look');
      const demo = look?.firstElementChild;
      const heading = s.closest('section')?.querySelector('h2,h3')?.textContent ?? '';
      const controls = [...s.querySelectorAll(':scope > :not(.stage__look)')].map((c) => `${c.tagName}.${c.className}:${c.textContent.trim().slice(0, 60)}`);
      const buttons = [...(look?.querySelectorAll('button,[role=button],[role=combobox]') ?? [])].slice(0, 14).map((b) => (b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 28));
      return `stage ${r(s)} look ${look ? r(look) : '-'} demo ${demo ? demo.className + ' ' + r(demo) : '-'} h="${heading}" scroll=${look ? look.scrollHeight + '/' + look.clientHeight : ''}\n    controls: ${controls.join(' | ')}\n    buttons: ${buttons.join(' | ')}`;
    });
    return stages;
  });
  console.log('=== ' + slug + '\n  ' + info.join('\n  '));
  } catch (e) { console.log('=== ' + slug + ' ERR ' + e.message.slice(0, 100)); }
}
await browser.close();
