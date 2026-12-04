#!/usr/bin/env node
import { chromium } from 'playwright';

const USAGE = `Usage: node scripts/check-look-diff.mjs <slug> [<slug> ...] [--base http://localhost:4100]

Shoots each preview panel in the Default and the Modern look with motion frozen and fails when
less than 0.5% of its pixels change: the Style switch must visibly change a reworked component.`;

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('--help')) {
  console.log(USAGE);
  process.exit(args.includes('--help') ? 0 : 1);
}
const baseIndex = args.indexOf('--base');
const base = baseIndex === -1 ? 'http://localhost:4100' : args[baseIndex + 1];
const slugs = args.filter(
  (arg, index) => !arg.startsWith('--') && (baseIndex === -1 || index !== baseIndex + 1),
);

const browser = await chromium.launch({ channel: process.env.COMPARE_CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: 1300, height: 1400 } });
await page.goto(`${base}/docs/`);

const FREEZE =
  '*, *::before, *::after { animation-play-state: paused !important; animation-delay: -10s !important; transition: none !important; caret-color: transparent !important; }';
const LIMIT = 0.5;

async function shoot(slug, look) {
  await page.evaluate((value) => localStorage.setItem('ai-kit-docs:look', value), look);
  await page.goto(`${base}/docs/${slug}/`, { waitUntil: 'networkidle' });
  await page.locator('[data-slot="preview-panel"]').first().waitFor();
  await page.waitForTimeout(3000);
  await page.addStyleTag({ content: FREEZE });
  await page.waitForTimeout(300);
  const panels = page.locator('[data-slot="preview-panel"]');
  const shots = [];
  for (let index = 0; index < (await panels.count()); index += 1) {
    shots.push((await panels.nth(index).screenshot()).toString('base64'));
  }
  return shots;
}

function changedShare(first, second) {
  return page.evaluate(
    async ([a, b]) => {
      const load = (data) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.src = `data:image/png;base64,${data}`;
        });
      const [left, right] = await Promise.all([load(a), load(b)]);
      const width = Math.max(left.width, right.width);
      const height = Math.max(left.height, right.height);
      const pixels = (image) => {
        const canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, width, height).data;
      };
      const one = pixels(left);
      const two = pixels(right);
      let changed = 0;
      for (let index = 0; index < one.length; index += 4) {
        const delta =
          Math.abs(one[index] - two[index]) +
          Math.abs(one[index + 1] - two[index + 1]) +
          Math.abs(one[index + 2] - two[index + 2]);
        if (delta > 24) {
          changed += 1;
        }
      }
      return (changed / (width * height)) * 100;
    },
    [first, second],
  );
}

let same = 0;
for (const slug of slugs) {
  const plain = await shoot(slug, 'default');
  const modern = await shoot(slug, 'modern');
  if (plain.length === 0) {
    console.log(`MISS ${slug}: no preview panels`);
    same += 1;
    continue;
  }
  if (plain.length !== modern.length) {
    console.log(`MISS ${slug}: ${plain.length} panels in default, ${modern.length} in modern`);
    same += 1;
    continue;
  }
  for (let index = 0; index < plain.length; index += 1) {
    const share = await changedShare(plain[index], modern[index]);
    const flat = share < LIMIT;
    if (flat) {
      same += 1;
    }
    console.log(`${flat ? 'SAME' : 'ok  '} ${slug} #${index}: ${share.toFixed(2)}% of pixels change`);
  }
}
await browser.close();
console.log(
  same
    ? `check-look-diff: ${same} panel(s) look the same in Default and Modern`
    : 'check-look-diff: every panel changes with the style',
);
process.exit(same ? 1 : 0);
