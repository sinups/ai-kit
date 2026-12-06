#!/usr/bin/env node
import { chromium } from 'playwright';

const USAGE = `Usage: node scripts/check-preview-overflow.mjs [slug ...] [--widths 1400,390] [--looks default,modern] [--open]

Opens every docs page (or the given slugs) on the running site and reports each preview panel
whose content sticks out of the panel or is cut off by it: an element that starts left of or
above the panel or ends right of or below it, a panel that can be scrolled sideways or down, or
text and controls pressed against the edge of a panel without padding.

--open  also opens the picker or popover marked in a preview with data-preview-open (the marked
        element, or the first control inside it with aria-haspopup or aria-expanded) and reports
        the open dropdown when it leaves the panel. A dropdown already open on load is measured
        as it is.

Inside the panel an element is measured against the nearest box that clips it. A box with
overflow hidden or clip that cuts a text or a control is reported. A box that scrolls (overflow
auto or scroll) is taken as intended scrolling and is not checked: a list whose last row ends
mid-row is not reported, so look at long lists yourself. Ellipsis and line clamps are not
reported either, nor text that is faded out, moved by a transform or shows less than a third of
itself: that is a label waiting off stage (a loading button, a rolling counter). A page that answers with an error is reported as its HTTP status.`;

const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log(USAGE);
  process.exit(0);
}
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};
const base = option('base', 'http://localhost:4100');
const widths = option('widths', '1400,390').split(',').map(Number);
const looks = option('looks', 'default,modern').split(',');
const openDropdowns = args.includes('--open');
const optionValues = new Set(
  ['--widths', '--looks', '--base'].flatMap((flag) => [flag, option(flag.slice(2))])
);
let slugs = args.filter((arg) => !optionValues.has(arg) && !arg.startsWith('--'));

const browser = await chromium.launch({ channel: process.env.COMPARE_CHANNEL ?? 'chrome' });
const context = await browser.newContext();
const page = await context.newPage();

if (slugs.length === 0) {
  await page.goto(`${base}/docs/`);
  slugs = await page.evaluate(() =>
    [
      ...new Set(
        [...document.querySelectorAll('a[href*="/docs/"]')]
          .map((link) => new URL(link.href).pathname.replace(/^.*\/docs\//, '').replace(/\/$/, ''))
          .filter((slug) => slug && !slug.includes('/'))
      ),
    ].sort()
  );
}

function inspectPanels(only) {
  const result = [];
  const nameOf = (element) =>
    element.getAttribute('aria-label') ||
    (element.innerText ?? element.textContent)?.trim().replace(/\s+/g, ' ').slice(0, 30) ||
    element.tagName.toLowerCase();
  document.querySelectorAll('[data-slot="preview-panel"]').forEach((panel, index) => {
    if (only !== null && only !== index) {
      return;
    }
    const scroller = panel.firstElementChild;
    if (!scroller) {
      return;
    }
    const box = scroller.getBoundingClientRect();
    if (box.height === 0) {
      return;
    }
    const title = panel.closest('[id^="example-"]')?.id.replace('example-', '') ?? `panel ${index}`;
    if (only !== null) {
      const trigger = panel.querySelector('[data-preview-trigger]');
      const dropdown = trigger && document.getElementById(trigger.getAttribute('aria-controls'));
      if (!trigger || trigger.getAttribute('aria-expanded') !== 'true' || !dropdown) {
        result.push(`${title}: open: the marked trigger did not open a dropdown`);
      } else {
        const rect = dropdown.getBoundingClientRect();
        const sides = {
          left: box.left - rect.left,
          right: rect.right - box.right,
          top: box.top - rect.top,
          bottom: rect.bottom - box.bottom,
        };
        const [side, cut] = Object.entries(sides).sort((a, b) => b[1] - a[1])[0];
        if (cut > 1) {
          result.push(
            `${title}: open: cut ${Math.round(cut)}px ${side} at the dropdown “${nameOf(trigger)}”`
          );
        }
      }
    }
    if (scroller.scrollWidth > scroller.clientWidth + 1) {
      result.push(`${title}: scrolls sideways by ${scroller.scrollWidth - scroller.clientWidth}px`);
    }
    let worst = null;
    scroller.querySelectorAll('*').forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || style.position === 'fixed') {
        return;
      }
      const owned =
        [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()) ||
        ['INPUT', 'BUTTON', 'LABEL', 'SVG', 'IMG'].includes(element.tagName.toUpperCase());
      let clip = null;
      for (
        let parent = element.parentElement;
        parent && parent !== scroller && !clip;
        parent = parent.parentElement
      ) {
        const parentStyle = getComputedStyle(parent);
        if (parentStyle.overflowX !== 'visible' || parentStyle.overflowY !== 'visible') {
          clip = parent;
        }
      }
      if (clip) {
        let moving = false;
        for (let node = element; node && node !== clip; node = node.parentElement) {
          const nodeStyle = getComputedStyle(node);
          moving ||= nodeStyle.opacity === '0' || nodeStyle.transform !== 'none';
        }
        const clipStyle = getComputedStyle(clip);
        const scrolls = /auto|scroll/.test(`${clipStyle.overflowX} ${clipStyle.overflowY}`);
        const truncates =
          clipStyle.textOverflow === 'ellipsis' ||
          (clipStyle.webkitLineClamp && clipStyle.webkitLineClamp !== 'none');
        const area = clip.getBoundingClientRect();
        const crosses =
          rect.left < area.right &&
          rect.right > area.left &&
          rect.top < area.bottom &&
          rect.bottom > area.top;
        const shown =
          Math.min(rect.bottom, area.bottom) - Math.max(rect.top, area.top) >= rect.height / 3 &&
          Math.min(rect.right, area.right) - Math.max(rect.left, area.left) >= rect.width / 3;
        if (
          !owned ||
          scrolls ||
          truncates ||
          moving ||
          !shown ||
          area.width < 2 ||
          area.height < 2 ||
          !crosses
        ) {
          return;
        }
        const inner = {
          left: area.left - rect.left,
          right: rect.right - area.right,
          top: area.top - rect.top,
          bottom: rect.bottom - area.bottom,
        };
        const [side, cut] = Object.entries(inner).sort((a, b) => b[1] - a[1])[0];
        if (cut > 1 && (!worst || cut > worst.cut)) {
          worst = {
            cut,
            side: 'inner',
            text: `cut ${Math.round(cut)}px ${side} by a box that clips its content at “${nameOf(element)}”`,
          };
        }
        return;
      }
      const gapLeft = rect.left - box.left;
      const gapTop = rect.top - box.top;
      const narrow = rect.width < box.width * 0.9;
      if (
        owned &&
        narrow &&
        scroller.scrollTop === 0 &&
        ((gapLeft >= 0 && gapLeft < 6) || (gapTop >= 0 && gapTop < 6))
      ) {
        const name = nameOf(element);
        const cut = 0.5;
        if (!worst || worst.cut < cut) {
          worst = {
            cut,
            text: `touches the ${gapLeft < 6 ? 'left' : 'top'} edge at “${name}”`,
          };
        }
      }
      const sides = {
        left: box.left - rect.left,
        right: scroller.scrollLeft === 0 ? rect.right - box.right : 0,
        top: scroller.scrollTop === 0 ? box.top - rect.top : 0,
        bottom: owned && scroller.scrollTop === 0 ? rect.bottom - box.bottom : 0,
      };
      const [side, cut] = Object.entries(sides).sort((a, b) => b[1] - a[1])[0];
      if (cut > 1 && (!worst || cut > worst.cut)) {
        worst = { cut, side, text: `cut ${Math.round(cut)}px ${side} at “${nameOf(element)}”` };
      }
    });
    if (worst) {
      result.push(`${title}: ${worst.text}`);
    }
    const hiddenBelow =
      scroller.scrollHeight -
      scroller.clientHeight -
      parseFloat(getComputedStyle(scroller).paddingBottom);
    if (hiddenBelow > 1 && worst?.side !== 'bottom') {
      result.push(`${title}: content goes ${Math.round(hiddenBelow)}px below the panel`);
    }
  });
  return result;
}

function markTriggers() {
  const marked = [];
  document.querySelectorAll('[data-slot="preview-panel"]').forEach((panel, index) => {
    const holder = panel.querySelector('[data-preview-open]');
    if (!holder) {
      return;
    }
    const selector = '[aria-haspopup], [aria-expanded]';
    const trigger = holder.matches(selector) ? holder : holder.querySelector(selector);
    trigger?.setAttribute('data-preview-trigger', '');
    marked.push({ index, found: Boolean(trigger) });
  });
  return marked;
}

async function inspectOpenDropdowns() {
  const lines = [];
  const marked = await page.evaluate(markTriggers);
  for (const { index, found } of marked) {
    const panel = page.locator('[data-slot="preview-panel"]').nth(index);
    if (!found) {
      lines.push(...(await page.evaluate(inspectPanels, index)));
      continue;
    }
    await panel.evaluate((element) => element.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(400);
    const trigger = panel.locator('[data-preview-trigger]');
    const openedHere = (await trigger.getAttribute('aria-expanded')) !== 'true';
    if (openedHere) {
      await trigger.click();
    }
    await page.waitForTimeout(500);
    lines.push(...(await page.evaluate(inspectPanels, index)));
    if (openedHere) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  }
  return lines;
}

async function httpStatusOf(url) {
  const response = await page.request.get(url);
  return response.status();
}

const httpLine = (status) =>
  `HTTP ${status}: ${status === 404 ? 'no such page, check the slug' : 'the site answered with an error'}`;

async function inspectPage(slug) {
  const url = `${base}/docs/${slug}/`;
  let response;
  try {
    response = await page.goto(url);
  } catch (error) {
    if (!error.message.includes('ERR_HTTP_RESPONSE_CODE_FAILURE')) {
      throw error;
    }
    return [httpLine(await httpStatusOf(url))];
  }
  if (!response || !response.ok()) {
    return [response ? httpLine(response.status()) : 'HTTP no response: is the site running?'];
  }
  await page.waitForTimeout(1200);
  const found = await page.evaluate(inspectPanels, null);
  if (openDropdowns) {
    found.push(...(await inspectOpenDropdowns()));
  }
  return [...new Set(found)];
}

const problems = [];
for (const look of looks) {
  await page.goto(`${base}/docs/`);
  await page.evaluate((value) => localStorage.setItem('ai-kit-docs:look', value), look);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    for (const slug of slugs) {
      const prefix = `${look} ${width}px /docs/${slug}/`;
      let lines = null;
      for (let attempt = 0; attempt < 2 && lines === null; attempt += 1) {
        try {
          lines = await inspectPage(slug);
        } catch (error) {
          if (attempt === 1) {
            lines = [`could not be checked: ${error.message.split('\n')[0]}`];
          }
        }
      }
      for (const line of lines) {
        problems.push(`${prefix} ${line}`);
      }
    }
  }
}

await browser.close();
if (problems.length === 0) {
  console.log(`check-preview-overflow: ${slugs.length} pages, nothing sticks out`);
} else {
  console.log(problems.join('\n'));
  console.log(`check-preview-overflow: ${problems.length} problems on ${slugs.length} pages`);
  process.exitCode = 1;
}
