#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright';

const USAGE = `Usage: node scripts/compare-affect.mjs <affect-slug> <our-slug> [options]
       node scripts/compare-affect.mjs --pairs scripts/affect-pairs.json [--only <our-slug>,…]

  --look modern|default      our look, modern by default
  --ours-example <n|title>   which of our preview panels: index or example title, 0 by default
  --theirs-example <n>       which of their previews, 0 by default
  --ours-click "<name>"      press this control before shooting: the light and dark rows show the
  --theirs-click "<name>"    opened state, the crop grows to include the popover, menu or dialog
  --ours-hover "<name>"      the same with a hover instead of a press
  --theirs-hover "<name>"
                             <name> is an aria-label, a button name, a visible text or css:<selector>
  --ours-selector <css>      crop to this element inside the panel, e.g. [data-code-block]
  --theirs-selector <css>
  --frames 0,80,160,320,640  ms after the press or hover to capture; without one, ms after load
  --no-motion                skip the motion frames
  --out <name>               output file name without .png, <our-slug> by default
  --width 1200               viewport width
  --base http://localhost:4100
  --no-open                  do not open the result

  --pairs <file>             run every entry of a JSON array of
                             { theirs, ours, fit, out?, oursExample?, theirsExample?, oursClick?,
                               theirsClick?, oursHover?, theirsHover?, oursSelector?,
                               theirsSelector?, look?, frames?, note? }
  --only <slug>,…            with --pairs: only entries whose ours or out is listed

Writes .playwright-mcp/compare/<out>.png: affectUI on the left, ai-kit on the right, light and
dark, then the motion frames. Both sides are drawn at one scale; the CSS size of every crop is
printed under it.`;

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const pairsFile = option('pairs');
if (flag('help') || (!pairsFile && (args.length < 2 || args[0].startsWith('--')))) {
  console.log(USAGE);
  process.exit(flag('help') ? 0 : 1);
}

const width = Number(option('width', '1200'));
const oursBase = option('base', 'http://localhost:4100');
const DEFAULT_FRAMES = '0,80,160,320,640';
const PAD = 24;
const SCALE = 2;
const MAX_IMAGE_PX = 16000;
const PANEL_TIMEOUT = 120000;
const SETTLE_MS = 900;

const outDir = path.resolve('.playwright-mcp/compare');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: process.env.COMPARE_CHANNEL ?? 'chrome' });
const context = await browser.newContext({
  viewport: { width, height: 1600 },
  deviceScaleFactor: SCALE,
});

const escapeHtml = (text) =>
  String(text).replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

async function openTheirs(page, job, dark) {
  await page
    .goto(`https://www.affectui.com/components/${job.theirs}`, {
      waitUntil: 'networkidle',
      timeout: 60000,
    })
    .catch(async (error) => {
      if (!/Timeout/i.test(error.message) || !(await page.locator('.stage').count())) {
        throw error;
      }
    });
  const decline = page.getByRole('button', { name: 'Decline' });
  if (await decline.count()) {
    await decline
      .first()
      .click()
      .catch(() => {});
  }
  await page.evaluate((isDark) => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  }, dark);
  await page.waitForTimeout(1200);
  const stages = page.locator('main .stage');
  const count = await stages.count();
  if (!count) {
    throw new Error(`affectUI: no preview area (.stage) on /components/${job.theirs}`);
  }
  const index = Number(job.theirsExample ?? 0);
  if (index >= count) {
    throw new Error(`affectUI: example ${index} asked, the page has ${count}`);
  }
  return stages.nth(index).elementHandle();
}

async function openOurs(page, job, dark) {
  await page.addInitScript(
    ([origin, look]) => {
      if (window.location.origin === origin) {
        window.localStorage.setItem('ai-kit-docs:look', look);
      }
    },
    [new URL(oursBase).origin, job.look]
  );
  await page.goto(`${oursBase}/docs/${job.ours}/`, { timeout: PANEL_TIMEOUT });
  await page.waitForSelector('[data-slot="preview-panel"]', { timeout: PANEL_TIMEOUT });
  await page.waitForTimeout(2000);
  await page
    .getByRole('radiogroup', { name: 'Color scheme' })
    .getByRole('radio', { name: dark ? 'Dark theme' : 'Light theme' })
    .click();
  await page.waitForTimeout(500);
  const example = job.oursExample ?? 0;
  const index = await page.evaluate((wanted) => {
    const titles = [];
    let heading = '';
    for (const node of document.querySelectorAll('h2, h3, h4, [data-slot="preview-panel"]')) {
      if (node.matches('[data-slot="preview-panel"]')) {
        titles.push(heading);
        heading = '';
      } else {
        heading = node.textContent.trim();
      }
    }
    if (typeof wanted === 'number') {
      return wanted < titles.length ? wanted : { titles };
    }
    const lower = wanted.toLowerCase();
    const exact = titles.findIndex((title) => title.toLowerCase() === lower);
    const found = exact === -1 ? titles.findIndex((title) => title.toLowerCase().includes(lower)) : exact;
    return found === -1 ? { titles } : found;
  }, /^\d+$/.test(String(example)) ? Number(example) : String(example));
  if (typeof index !== 'number') {
    throw new Error(
      `ai-kit: no example “${example}” on /docs/${job.ours}/, there are: ${index.titles
        .map((title, position) => `${position} “${title}”`)
        .join(', ')}`
    );
  }
  return page.locator('[data-slot="preview-panel"]').nth(index).elementHandle();
}

async function findTarget(page, root, name) {
  if (name.startsWith('css:')) {
    const selector = name.slice(4);
    return (await root.$(selector)) ?? (await page.$(selector));
  }
  const label = `[aria-label=${JSON.stringify(name)}]`;
  const inside = await root.$(label);
  if (inside) {
    return inside;
  }
  const scope = page.locator('[data-compare-root]');
  const candidates = [
    scope.getByRole('button', { name }),
    scope.getByRole('combobox', { name }),
    scope.getByText(name),
    page.locator(label),
    page.getByRole('button', { name }),
    page.getByText(name),
  ];
  for (const candidate of candidates) {
    if (await candidate.count()) {
      return candidate.first().elementHandle();
    }
  }
  return null;
}

const rememberVisible = (page) =>
  page.evaluate(() => {
    const seen = new WeakSet();
    for (const node of document.querySelectorAll('body *')) {
      const box = node.getBoundingClientRect();
      if (
        box.width > 0 &&
        box.height > 0 &&
        node.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      ) {
        seen.add(node);
      }
    }
    window.compareSeen = seen;
  });

const measure = (page, root, selector) =>
  page.evaluate(
    ([panel, selector]) => {
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const rectOf = (node) => {
        const box = node.getBoundingClientRect();
        return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
      };
      const intersect = (a, b) => ({
        left: Math.max(a.left, b.left),
        top: Math.max(a.top, b.top),
        right: Math.min(a.right, b.right),
        bottom: Math.min(a.bottom, b.bottom),
      });
      const panelRect = rectOf(panel);
      const MIN_LAYER = 20;

      let overflow = null;
      const scrollers = [panel, ...panel.querySelectorAll(':scope > *, :scope > * > *')];
      for (const node of scrollers) {
        const style = window.getComputedStyle(node);
        if (style.overflowY === 'visible' && style.overflowX === 'visible') {
          continue;
        }
        const tall = node.scrollHeight - node.clientHeight > 1;
        const wide = node.scrollWidth - node.clientWidth > 1;
        if (tall || wide) {
          overflow = {
            content: `${node.scrollWidth} × ${node.scrollHeight}`,
            box: `${node.clientWidth} × ${node.clientHeight}`,
          };
          break;
        }
      }

      let target = null;
      if (selector) {
        const node = panel.querySelector(selector);
        if (node) {
          target = rectOf(node);
        }
      }

      const layers = [];
      const seen = window.compareSeen;
      if (seen) {
        for (const node of document.querySelectorAll('body *')) {
          if (seen.has(node)) {
            continue;
          }
          let rect = rectOf(node);
          if (rect.right - rect.left < MIN_LAYER || rect.bottom - rect.top < MIN_LAYER) {
            continue;
          }
          if (!panel.contains(node) && node.closest('header, nav, footer')) {
            continue;
          }
          if (!node.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
            continue;
          }
          if (
            rect.right - rect.left >= viewport.width - 1 &&
            rect.bottom - rect.top >= viewport.height - 1
          ) {
            continue;
          }
          const position = window.getComputedStyle(node).position;
          const topLayer = node.matches('dialog[open], :popover-open');
          if (position !== 'absolute' && position !== 'fixed' && !topLayer) {
            continue;
          }
          if (panel.contains(node)) {
            let fixed = topLayer;
            for (let parent = node; parent && parent !== panel; parent = parent.parentElement) {
              const style = window.getComputedStyle(parent);
              if (style.position === 'fixed') {
                fixed = true;
                break;
              }
              if (parent !== node && (style.overflowX !== 'visible' || style.overflowY !== 'visible')) {
                rect = intersect(rect, rectOf(parent));
              }
            }
            if (!fixed) {
              const style = window.getComputedStyle(panel);
              if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
                rect = intersect(rect, panelRect);
              }
            }
            if (rect.right - rect.left <= 0 || rect.bottom - rect.top <= 0) {
              continue;
            }
          }
          layers.push(rect);
        }
      }
      return { viewport, panel: panelRect, overflow, target, layers };
    },
    [root, selector ?? null]
  );

function clipFrom(measured, selector, withLayers) {
  const { viewport, panel, target, layers } = measured;
  let rect = panel;
  const notes = [];
  if (selector) {
    if (target) {
      const padded = {
        left: target.left - PAD,
        top: target.top - PAD,
        right: target.right + PAD,
        bottom: target.bottom + PAD,
      };
      if (target.bottom > panel.bottom + 1 || target.right > panel.right + 1) {
        notes.push('the element runs past the panel, clipped to the panel');
      }
      rect = {
        left: Math.max(padded.left, panel.left),
        top: Math.max(padded.top, panel.top),
        right: Math.min(padded.right, panel.right),
        bottom: Math.min(padded.bottom, panel.bottom),
      };
    } else {
      notes.push(`no element ${selector} in the panel, whole panel shown`);
    }
  }
  if (measured.overflow) {
    notes.push(
      `content overflows the panel: ${measured.overflow.content} in ${measured.overflow.box}, clipped`
    );
  }
  if (withLayers) {
    const outside = layers.filter(
      (layer) =>
        layer.left < rect.left - 0.5 ||
        layer.top < rect.top - 0.5 ||
        layer.right > rect.right + 0.5 ||
        layer.bottom > rect.bottom + 0.5
    );
    for (const layer of outside) {
      rect = {
        left: Math.min(rect.left, layer.left - PAD / 2),
        top: Math.min(rect.top, layer.top - PAD / 2),
        right: Math.max(rect.right, layer.right + PAD / 2),
        bottom: Math.max(rect.bottom, layer.bottom + PAD / 2),
      };
    }
    if (!layers.length) {
      notes.push('no floating layer appeared: the change, if any, is inside the panel');
    } else if (outside.length) {
      notes.push('crop includes the opened layer outside the panel');
    }
  }
  const left = Math.max(Math.round(rect.left), 0);
  const top = Math.max(Math.round(rect.top), 0);
  const right = Math.min(Math.round(rect.right), viewport.width);
  const bottom = Math.min(Math.round(rect.bottom), viewport.height);
  if (Math.round(rect.bottom) > viewport.height || Math.round(rect.top) < 0) {
    notes.push('cut by the viewport');
  }
  return {
    clip: { x: left, y: top, width: Math.max(right - left, 1), height: Math.max(bottom - top, 1) },
    notes,
  };
}

async function prepare(side, job, dark) {
  const page = await context.newPage();
  const root = side === 'theirs' ? await openTheirs(page, job, dark) : await openOurs(page, job, dark);
  await root.evaluate((node) => {
    node.setAttribute('data-compare-root', '');
    node.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await page.mouse.move(1, 1);
  await page.waitForTimeout(300);
  return { page, root };
}

async function act(page, root, action) {
  const target = await findTarget(page, root, action.name);
  if (!target) {
    return false;
  }
  await rememberVisible(page);
  await target.hover();
  if (action.kind === 'click') {
    await target.click();
  }
  return true;
}

async function open(page, root, action) {
  if (!(await act(page, root, action))) {
    return 0;
  }
  await page.waitForTimeout(SETTLE_MS);
  if (action.kind !== 'click' || (await measure(page, root, null)).layers.length) {
    return 1;
  }
  const before = await root.evaluate((node) => node.innerHTML.length);
  await act(page, root, action);
  await page.waitForTimeout(SETTLE_MS);
  if ((await measure(page, root, null)).layers.length) {
    return 2;
  }
  if ((await root.evaluate((node) => node.innerHTML.length)) >= before) {
    return 2;
  }
  await act(page, root, action);
  await page.waitForTimeout(SETTLE_MS);
  return 3;
}

const describeAction = (action) =>
  action.kind === 'click' ? `opened by “${action.name}”` : `hover on “${action.name}”`;

async function capture(side, job) {
  const selector = side === 'theirs' ? job.theirsSelector : job.oursSelector;
  const click = side === 'theirs' ? job.theirsClick : job.oursClick;
  const hover = side === 'theirs' ? job.theirsHover : job.oursHover;
  const action = click ? { kind: 'click', name: click } : hover ? { kind: 'hover', name: hover } : null;
  const shots = [];
  let motionClip = null;
  let motionPresses = 1;

  for (const dark of [false, true]) {
    const { page, root } = await prepare(side, job, dark);
    const scheme = dark ? 'dark' : 'light';
    try {
      let label = scheme;
      let acted = false;
      if (action) {
        const presses = await open(page, root, action);
        acted = presses > 0;
        if (!dark) {
          motionPresses = presses;
        }
        if (acted) {
          label = `${scheme} · ${describeAction(action)}`;
        } else {
          label = `${scheme} · no control “${action.name}”, closed state`;
        }
      }
      const { clip, notes } = clipFrom(await measure(page, root, selector), selector, acted);
      shots.push({ label, clip, notes, data: await page.screenshot({ clip }) });
      if (!dark) {
        motionClip = acted ? clip : null;
        if (!action && job.motion && job.framesGiven) {
          let last = 0;
          for (const ms of job.frames) {
            await page.waitForTimeout(Math.max(ms - last, 0));
            last = ms;
            shots.push({ label: `+${ms}ms`, clip, notes: [], data: await page.screenshot({ clip }), motion: true });
          }
        }
      }
    } finally {
      await page.close();
    }
  }

  if (action && motionClip && job.motion) {
    const { page, root } = await prepare(side, job, false);
    try {
      for (let press = 1; press < motionPresses; press += 1) {
        await act(page, root, action);
        await page.waitForTimeout(SETTLE_MS);
      }
      if (await act(page, root, action)) {
        let last = 0;
        for (const ms of job.frames) {
          await page.waitForTimeout(Math.max(ms - last, 0));
          last = ms;
          shots.push({
            label: `${action.name} +${ms}ms`,
            clip: motionClip,
            notes: [],
            data: await page.screenshot({ clip: motionClip }),
            motion: true,
          });
        }
      }
    } finally {
      await page.close();
    }
  }
  return shots;
}

const sizeOf = (shot) => `${shot.clip.width} × ${shot.clip.height}`;

function cell(shot) {
  if (!shot) {
    return '<figure class="empty"><figcaption>—</figcaption></figure>';
  }
  const caption = [shot.label, `${sizeOf(shot)} CSS px`, ...shot.notes].map(escapeHtml).join(' · ');
  return `<figure><img width="${shot.clip.width}" height="${shot.clip.height}" src="data:image/png;base64,${shot.data.toString('base64')}"><figcaption style="max-width:${Math.max(shot.clip.width, 320)}px">${caption}</figcaption></figure>`;
}

async function compose(job, theirs, ours) {
  const pair = (list, motion) => list.filter((shot) => Boolean(shot.motion) === motion);
  const rows = [];
  for (const motion of [false, true]) {
    const left = pair(theirs, motion);
    const right = pair(ours, motion);
    for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
      rows.push(cell(left[index]) + cell(right[index]));
    }
  }
  const title = `${job.theirs} (affectUI) ↔ ${job.ours} (ai-kit, ${job.look})`;
  const html = (scale) => `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0}
body{padding:24px;font:13px/1.4 system-ui;background:#e9ecef;color:#212529;width:max-content}
h1{font-size:15px;margin:0 0 4px}
p{margin:0 0 16px;color:#495057}
.grid{display:grid;grid-template-columns:max-content max-content;gap:16px 24px;align-items:start}
.head{font-weight:600;font-size:14px}
figure{margin:0}
img{display:block;background:#fff;outline:1px solid #ced4da}
figcaption{color:#495057;font-size:12px;margin-top:4px}
</style><h1>${escapeHtml(title)}</h1>
<p>Both sides at one scale: 1 CSS px = ${scale} image px. Crops are not stretched.${job.note ? ` ${escapeHtml(job.note)}` : ''}</p>
<div class="grid">
<div class="head">affectUI</div><div class="head">ai-kit</div>
${rows.join('\n')}
</div>`;

  const out = path.join(outDir, `${job.out}.png`);
  const render = async (target, scale) => {
    const page = await target.newPage();
    try {
      await page.setContent(html(scale));
      await page.waitForTimeout(300);
      const size = await page.evaluate(() => ({
        width: Math.ceil(document.body.getBoundingClientRect().width),
        height: Math.ceil(document.body.getBoundingClientRect().height),
      }));
      if (scale > 1 && Math.max(size.width, size.height) * scale > MAX_IMAGE_PX) {
        return false;
      }
      await page.setViewportSize({ width: size.width, height: Math.min(size.height, 1600) });
      writeFileSync(out, await page.screenshot({ fullPage: true }));
      return true;
    } finally {
      await page.close();
    }
  };
  if (!(await render(context, SCALE))) {
    const flat = await browser.newContext({ deviceScaleFactor: 1 });
    try {
      await render(flat, 1);
    } finally {
      await flat.close();
    }
  }
  return out;
}

async function compare(job) {
  const theirs = await capture('theirs', job);
  const ours = await capture('ours', job);
  const out = await compose(job, theirs, ours);
  const statics = (list) => list.filter((shot) => !shot.motion);
  return { out, theirs: statics(theirs), ours: statics(ours) };
}

function report(result) {
  console.log(result.out);
  for (const side of ['theirs', 'ours']) {
    for (const shot of result[side]) {
      const notes = shot.notes.length ? ` (${shot.notes.join('; ')})` : '';
      console.log(`  ${side.padEnd(6)} ${shot.label}: ${sizeOf(shot)} CSS px${notes}`);
    }
  }
}

const normalize = (entry) => {
  const frames = String(entry.frames ?? DEFAULT_FRAMES);
  return {
    ...entry,
    look: entry.look ?? option('look', 'modern'),
    out: entry.out ?? entry.ours,
    frames: frames.split(',').map(Number),
    framesGiven: entry.frames !== undefined,
    motion: !flag('no-motion') && entry.motion !== false,
  };
};

const isNetworkError = (error) =>
  /net::|ERR_[A-Z_]+|Timeout \d+ms exceeded|ECONN|ENOTFOUND|socket hang up|Target .* closed/i.test(
    String(error?.message ?? error)
  );

let failed = 0;
if (pairsFile) {
  const only = option('only')?.split(',').map((slug) => slug.trim());
  const entries = JSON.parse(readFileSync(path.resolve(pairsFile), 'utf8')).map(normalize);
  const names = new Set();
  for (const entry of entries) {
    if (names.has(entry.out)) {
      console.error(`Two entries write ${entry.out}.png: give one of them "out".`);
      await browser.close();
      process.exit(1);
    }
    names.add(entry.out);
  }
  const jobs = only
    ? entries.filter((entry) => only.includes(entry.ours) || only.includes(entry.out))
    : entries;
  const summary = [];
  for (const [index, job] of jobs.entries()) {
    const name = `${job.theirs} ↔ ${job.ours}${job.out === job.ours ? '' : ` [${job.out}]`}`;
    console.log(`\n[${index + 1}/${jobs.length}] ${name}`);
    let result = null;
    let failure = null;
    for (let attempt = 0; attempt < 2 && !result; attempt += 1) {
      try {
        result = await compare(job);
      } catch (error) {
        failure = error;
        for (const page of context.pages()) {
          await page.close().catch(() => {});
        }
        if (attempt === 0 && isNetworkError(error)) {
          console.log(`  network error, retrying: ${String(error.message).split('\n')[0]}`);
        } else {
          break;
        }
      }
    }
    if (result) {
      report(result);
      const warnings = [...result.theirs, ...result.ours].flatMap((shot) => shot.notes);
      summary.push({
        name,
        ok: true,
        theirs: sizeOf(result.theirs[0]),
        ours: sizeOf(result.ours[0]),
        warnings: [...new Set(warnings)],
      });
    } else {
      const reason = String(failure?.message ?? failure).split('\n')[0];
      console.log(`  FAILED: ${reason}`);
      summary.push({ name, ok: false, reason });
    }
  }
  failed = summary.filter((item) => !item.ok).length;
  console.log(`\nSummary: ${summary.length - failed} ok, ${failed} failed`);
  for (const item of summary) {
    console.log(
      item.ok
        ? `  ok      ${item.name} — theirs ${item.theirs}, ours ${item.ours}${
            item.warnings.length ? ` — ${item.warnings.join('; ')}` : ''
          }`
        : `  FAILED  ${item.name} — ${item.reason}`
    );
  }
  await browser.close();
} else {
  const [theirsSlug, oursSlug] = args;
  const job = normalize({
    theirs: theirsSlug,
    ours: oursSlug,
    out: option('out'),
    oursExample: option('ours-example'),
    theirsExample: option('theirs-example'),
    oursClick: option('ours-click'),
    theirsClick: option('theirs-click'),
    oursHover: option('ours-hover'),
    theirsHover: option('theirs-hover'),
    oursSelector: option('ours-selector'),
    theirsSelector: option('theirs-selector'),
    frames: option('frames'),
  });
  let result;
  try {
    result = await compare(job);
  } finally {
    await browser.close();
  }
  report(result);
  if (!flag('no-open') && process.platform === 'darwin') {
    execFileSync('open', [result.out]);
  }
}
process.exit(failed ? 1 : 0);
