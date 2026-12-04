#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const USAGE = `Usage: node scripts/shoot-previews.mjs [slug ...] [--base http://localhost:4100]

Opens each component page on the running docs site and saves the first preview panel as
site/public/previews/<slug>-light.jpg and <slug>-dark.jpg. The Related cards and the registry
that the MCP server reads point at these files. Without slugs it shoots every component.`;

const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log(USAGE);
  process.exit(0);
}
const baseIndex = args.indexOf('--base');
const base = baseIndex === -1 ? 'http://localhost:4100' : args[baseIndex + 1];
let slugs = args.filter(
  (arg, index) => !arg.startsWith('--') && (baseIndex === -1 || index !== baseIndex + 1)
);

const outDir = path.resolve('site/public/previews');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: process.env.COMPARE_CHANNEL ?? 'chrome' });
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  deviceScaleFactor: 2,
  reducedMotion: 'reduce',
});
const page = await context.newPage();

if (slugs.length === 0) {
  const index = await (await fetch(`${base}/r/index.json`)).json();
  slugs = index.items.map((item) => item.slug);
}

await page.goto(`${base}/docs/`);
await page.evaluate(() => localStorage.setItem('ai-kit-docs:look', 'default'));

let saved = 0;
const failed = [];
for (const slug of slugs) {
  for (const theme of ['light', 'dark']) {
    try {
      await page.goto(`${base}/docs/${slug}/`);
      await page.waitForTimeout(1500);
      await page
        .getByRole('radiogroup', { name: 'Color scheme' })
        .getByRole('radio', { name: theme === 'dark' ? 'Dark theme' : 'Light theme' })
        .click();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(1200);
      const panel = page.locator('[data-slot="preview-panel"]').first();
      await panel.scrollIntoViewIfNeeded();
      const clip = await panel.evaluate((root) => {
        const panelBox = root.getBoundingClientRect();
        const content = root.querySelector('[data-slot="preview"]') ?? root;
        let left = Infinity;
        let top = Infinity;
        let right = -Infinity;
        let bottom = -Infinity;
        for (const element of content.querySelectorAll('*')) {
          const box = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          if (box.width === 0 || box.height === 0 || style.visibility === 'hidden') continue;
          if (box.width >= panelBox.width - 2 && box.height >= panelBox.height - 2) continue;
          const tag = element.tagName.toLowerCase();
          const ownText = [...element.childNodes].some(
            (node) => node.nodeType === 3 && node.textContent.trim()
          );
          const painted =
            ownText ||
            ['svg', 'img', 'canvas', 'video', 'input', 'textarea', 'button'].includes(tag) ||
            (style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent') ||
            style.backgroundImage !== 'none' ||
            parseFloat(style.borderTopWidth) > 0 ||
            parseFloat(style.borderLeftWidth) > 0 ||
            style.boxShadow !== 'none';
          if (!painted) continue;
          left = Math.min(left, box.left);
          top = Math.min(top, box.top);
          right = Math.max(right, box.right);
          bottom = Math.max(bottom, box.bottom);
        }
        left = Math.max(left, panelBox.left);
        top = Math.max(top, panelBox.top);
        right = Math.min(right, panelBox.right);
        bottom = Math.min(bottom, panelBox.bottom);
        if (!Number.isFinite(left)) {
          return { x: panelBox.left, y: panelBox.top, width: panelBox.width, height: panelBox.height };
        }
        const pad = 28;
        let width = Math.max(right - left + pad * 2, 320);
        let height = Math.max(bottom - top + pad * 2, 180);
        if (width / height > 16 / 9) height = width / (16 / 9);
        else width = height * (16 / 9);
        width = Math.min(width, panelBox.width);
        height = Math.min(height, panelBox.height);
        const centerX = (left + right) / 2;
        const centerY = (top + bottom) / 2;
        const x = Math.min(Math.max(centerX - width / 2, panelBox.left), panelBox.right - width);
        const y = Math.min(Math.max(centerY - height / 2, panelBox.top), panelBox.bottom - height);
        return { x: x + window.scrollX, y: y + window.scrollY, width, height };
      });
      const shot = await page.screenshot({ type: 'jpeg', quality: 76, clip, fullPage: true });
      writeFileSync(path.join(outDir, `${slug}-${theme}.jpg`), shot);
      saved += 1;
    } catch (error) {
      failed.push(`${slug} ${theme}: ${error.message.split('\n')[0]}`);
    }
  }
}

await browser.close();
console.log(`shoot-previews: ${saved} images in site/public/previews`);
if (failed.length > 0) {
  console.log(failed.join('\n'));
  process.exitCode = 1;
}
