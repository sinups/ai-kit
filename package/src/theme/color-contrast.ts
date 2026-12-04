import { luminance, toRgba } from '@mantine/core';

/** WCAG 1.4.3: the least contrast of text against the fill under it */
export const TEXT_CONTRAST = 4.5;

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

const NAMED = new Map([
  ['white', 'rgb(255, 255, 255)'],
  ['black', 'rgb(0, 0, 0)'],
]);
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const CHANNEL = '([0-9]+(?:\\.[0-9]+)?)';
const RGB = new RegExp(
  `^rgba?\\(\\s*${CHANNEL}\\s*[,\\s]\\s*${CHANNEL}\\s*[,\\s]\\s*${CHANNEL}\\s*(?:[,/]\\s*([0-9]*\\.?[0-9]+%?)\\s*)?\\)$`,
  'i',
);
const HSL = /^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0?\.\d+|\d+(\.\d+)?))?\s*\)$/i;

function alphaOf(value: string | undefined): number {
  if (value === undefined) {
    return 1;
  }
  return value.endsWith('%') ? Number(value.slice(0, -1)) / 100 : Number(value);
}

/** Channels of a color written as a hex, `rgb()`, comma-separated `hsl()`, `white` or `black`; `null` for the rest */
export function parseCssColor(value: string): Rgba | null {
  const text = value.trim().toLowerCase();
  const color = NAMED.get(text) ?? text;
  if (HEX.test(color)) {
    const digits = color.slice(1);
    const full = digits.length === 4 ? [...digits].map((char) => char + char).join('') : digits;
    return toRgba(`#${full}`);
  }
  const rgb = color.match(RGB);
  if (rgb) {
    const [r, g, b] = [rgb[1], rgb[2], rgb[3]].map(Number);
    const a = alphaOf(rgb[4]);
    return [r, g, b].every((channel) => channel <= 255) && a >= 0 && a <= 1 ? { r, g, b, a } : null;
  }
  return HSL.test(color) ? toRgba(color) : null;
}

/** WCAG contrast ratio of two opaque colors, from 1 to 21 */
export function contrastRatio(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/**
 * Contrast of text on a fill when both are written as colors and the fill is opaque; translucent
 * text is blended over the fill first. `null` when either value cannot be resolved without the page.
 */
export function literalContrast(text: string, background: string): number | null {
  const top = parseCssColor(text);
  const bottom = parseCssColor(background);
  if (!top || !bottom || bottom.a < 1) {
    return null;
  }
  const blend = (over: number, under: number) => Math.round(over * top.a + under * (1 - top.a));
  return contrastRatio(
    `rgb(${blend(top.r, bottom.r)}, ${blend(top.g, bottom.g)}, ${blend(top.b, bottom.b)})`,
    `rgb(${bottom.r}, ${bottom.g}, ${bottom.b})`,
  );
}
