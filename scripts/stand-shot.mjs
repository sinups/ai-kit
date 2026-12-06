#!/usr/bin/env node
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const USAGE = `Usage: node scripts/stand-shot.mjs <page>[,<page>…] [options]

Shoots every preview of the docs pages on the shared stand browser.

Options:
  --looks default,modern     docs looks (default: both)
  --schemes light,dark       color schemes (default: both)
  --widths 360,1200          viewport widths (default: 360,1200)
  --example <name>           only previews whose example title starts with <name> ("main" = the top preview)
  --out <dir>                where to write PNGs (default: shots/stand)
  --compare <dir>            print a pixel diff against same-named PNGs in <dir>
  --base <url>               docs origin (default: http://localhost:4100)
  --ws <file>                file with the browser ws endpoint
                             (default: $STAND_BROWSER_WS or /Users/sinups/.claude/jobs/2324e7e7/tmp/browser-ws)`;

function parseArgs(argv) {
  const options = {
    pages: [],
    looks: ['default', 'modern'],
    schemes: ['light', 'dark'],
    widths: [360, 1200],
    example: null,
    out: 'shots/stand',
    compare: null,
    base: 'http://localhost:4100',
    ws: process.env.STAND_BROWSER_WS ?? '/Users/sinups/.claude/jobs/2324e7e7/tmp/browser-ws',
  };
  const list = (value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    const next = () => {
      const value = argv[++index];
      if (value === undefined) throw new Error(`${arg} needs a value`);
      return value;
    };
    switch (arg) {
      case '--looks':
        options.looks = list(next());
        break;
      case '--schemes':
        options.schemes = list(next());
        break;
      case '--widths':
        options.widths = list(next()).map(Number);
        break;
      case '--example':
        options.example = next();
        break;
      case '--out':
        options.out = next();
        break;
      case '--compare':
        options.compare = next();
        break;
      case '--base':
        options.base = next().replace(/\/$/, '');
        break;
      case '--ws':
        options.ws = next();
        break;
      case '-h':
      case '--help':
        console.log(USAGE);
        process.exit(0);
        break;
      default:
        if (arg.startsWith('--')) throw new Error(`Unknown option ${arg}`);
        options.pages.push(...list(arg).map((page) => page.replace(/^\/?(docs\/)?|\/$/g, '')));
    }
  }
  for (const look of options.looks) {
    if (!['default', 'modern'].includes(look)) throw new Error(`Unknown look ${look}`);
  }
  for (const scheme of options.schemes) {
    if (!['light', 'dark'].includes(scheme)) throw new Error(`Unknown scheme ${scheme}`);
  }
  if (options.widths.some((width) => !Number.isFinite(width) || width <= 0)) {
    throw new Error('--widths takes positive numbers');
  }
  if (options.pages.length === 0)
    throw new Error('Name at least one docs page, for example task-list');
  return options;
}

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'preview';

const NO_MOTION = `*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  caret-color: transparent !important;
}
nextjs-portal {
  display: none !important;
}`;

async function setScheme(page, scheme) {
  const current = () => page.evaluate(() => document.documentElement.dataset.mantineColorScheme);
  if ((await current()) !== scheme) {
    const label = scheme === 'dark' ? 'Dark theme' : 'Light theme';
    const groups = page.getByRole('radiogroup', { name: 'Color scheme', exact: true });
    const count = await groups.count();
    for (let index = 0; index < count; index++) {
      const group = groups.nth(index);
      if (!(await group.isVisible())) continue;
      await group.getByRole('radio', { name: label }).click();
      break;
    }
    await page
      .waitForFunction(
        (value) => document.documentElement.dataset.mantineColorScheme === value,
        scheme,
        {
          timeout: 5000,
        }
      )
      .catch(() => {});
  }
  const actual = await current();
  if (actual !== scheme) {
    throw new Error(`Color scheme is "${actual}" after switching to "${scheme}"`);
  }
}

async function listPreviews(page) {
  return page.evaluate(() => {
    const follows = (a, b) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const examples = [...document.querySelectorAll('h2')].find(
      (h) => h.textContent.trim() === 'Examples'
    );
    const headings = [...document.querySelectorAll('h3')].filter(
      (h) => !h.closest('.overflow-auto')
    );
    return [...document.querySelectorAll('.overflow-auto')]
      .map((preview, index) => ({ preview, index }))
      .filter(({ preview }) => preview.getBoundingClientRect().width > 0)
      .map(({ preview, index }) => {
        if (!examples || !follows(examples, preview)) return { index, title: 'main' };
        const heading = headings.filter((h) => follows(h, preview)).pop();
        return { index, title: heading ? heading.textContent.trim() : 'main' };
      });
  });
}

async function loadDiffTools() {
  try {
    const [pngjs, pixelmatch] = await Promise.all([import('pngjs'), import('pixelmatch')]);
    return { PNG: pngjs.default?.PNG ?? pngjs.PNG, pixelmatch: pixelmatch.default ?? pixelmatch };
  } catch {
    throw new Error(
      '--compare needs pngjs and pixelmatch: install them with `corepack yarn add -D pngjs pixelmatch`'
    );
  }
}

function compare({ PNG, pixelmatch }, file, againstDir) {
  const name = file.split('/').pop();
  const other = join(againstDir, name);
  if (!existsSync(other)) return 'no baseline';
  const a = PNG.sync.read(readFileSync(file));
  const b = PNG.sync.read(readFileSync(other));
  if (a.width !== b.width || a.height !== b.height) {
    return `size ${b.width}x${b.height} -> ${a.width}x${a.height}`;
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
  if (changed > 0) writeFileSync(file.replace(/\.png$/, '.diff.png'), PNG.sync.write(diff));
  const percent = ((changed / (a.width * a.height)) * 100).toFixed(2);
  return `${changed} px (${percent}%)`;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const out = resolve(options.out);
  mkdirSync(out, { recursive: true });
  const diffTools = options.compare ? await loadDiffTools() : null;
  const endpoint = readFileSync(options.ws, 'utf8').trim();
  const browser = await chromium.connect(endpoint);
  let shots = 0;
  let failures = 0;
  for (const width of options.widths) {
    for (const look of options.looks) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        reducedMotion: 'reduce',
      });
      await context.addInitScript((value) => {
        localStorage.setItem('ai-kit-docs:look', value);
      }, look);
      const page = await context.newPage();
      try {
        for (const name of options.pages) {
          await page.goto(`${options.base}/docs/${name}/`, { waitUntil: 'load' });
          await page.addStyleTag({ content: NO_MOTION });
          await page.waitForLoadState('networkidle').catch(() => {});
          const lookApplied = await page.evaluate(() => localStorage.getItem('ai-kit-docs:look'));
          if (lookApplied !== look)
            throw new Error(`Look is "${lookApplied}" instead of "${look}"`);
          for (const scheme of options.schemes) {
            await setScheme(page, scheme);
            await page.waitForTimeout(300);
            const previews = (await listPreviews(page)).filter(
              (preview) =>
                !options.example ||
                preview.title.toLowerCase().startsWith(options.example.toLowerCase())
            );
            if (previews.length === 0) {
              console.warn(`! ${name} ${look} ${scheme} ${width}: no preview matches`);
              failures++;
            }
            const seen = new Map();
            for (const preview of previews) {
              const base = slug(preview.title);
              const repeat = seen.get(base) ?? 0;
              seen.set(base, repeat + 1);
              const file = join(
                out,
                `${name}--${base}${repeat ? `-${repeat + 1}` : ''}--${look}-${scheme}-${width}.png`
              );
              const locator = page.locator('.overflow-auto').nth(preview.index);
              await locator.scrollIntoViewIfNeeded();
              await locator.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
              shots++;
              const note = options.compare
                ? `  diff: ${compare(diffTools, file, resolve(options.compare))}`
                : '';
              console.log(`${file}${note}`);
            }
          }
        }
      } finally {
        await context.close().catch(() => {});
      }
    }
  }
  console.log(
    `stand-shot: ${shots} shots in ${out}${failures ? `, ${failures} without a match` : ''}`
  );
  if (failures) process.exitCode = 1;
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((error) => {
    console.error(`stand-shot: ${error.message}`);
    process.exit(1);
  });
