import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_THEME, mergeMantineTheme, rem } from '@mantine/core';
import {
  aiKitVariantColorResolver,
  createAiKitTheme,
  getAiKitActionIconVars,
  getAiKitButtonVars,
  isAiKitThemed,
  mergeAiKitTheme,
  normalizeAiKitSize,
} from './create-ai-kit-theme';

const theme = mergeMantineTheme(DEFAULT_THEME, createAiKitTheme());

describe('theme/normalizeAiKitSize', () => {
  it('drops the compact prefix and falls back to sm', () => {
    expect(normalizeAiKitSize('compact-xs')).toBe('xs');
    expect(normalizeAiKitSize(undefined)).toBe('sm');
    expect(normalizeAiKitSize('input-sm')).toBe('sm');
  });
});

describe('theme/create-ai-kit-theme size vars', () => {
  it('maps button and action icon sizes to kit control heights', () => {
    expect(getAiKitButtonVars('xs')).toEqual({
      '--button-height': 'var(--ae-control-height-xs)',
      '--button-padding-x': rem(6),
      '--button-fz': 'var(--ae-font-size-xs)',
      '--button-radius': 'var(--ae-control-radius)',
    });
    expect(getAiKitButtonVars('sm')['--button-padding-x']).toBe(
      `var(--ae-button-padding-x-sm, ${rem(8)})`,
    );
    expect(getAiKitActionIconVars('input-sm')['--ai-size']).toBe('var(--ae-control-height-sm)');
  });
});

describe('theme/aiKitVariantColorResolver', () => {
  const resolve = (variant: string, color?: string) =>
    aiKitVariantColorResolver({ theme, variant, color: color ?? theme.primaryColor });

  it('keeps filled on the primary color and fills red with the danger token', () => {
    expect(resolve('filled').background).toBe('var(--mantine-color-blue-filled)');
    expect(resolve('filled', 'red').background).toBe('var(--ae-danger-fill)');
  });

  it('writes filled primary text in the primary contrast color, which follows the look', () => {
    expect(resolve('filled').color).toBe('var(--mantine-primary-color-contrast)');
    expect(resolve('filled', 'teal').color).not.toBe('var(--mantine-primary-color-contrast)');
  });

  it('renders light as a soft tag tinted by tone and default as a ghost button', () => {
    expect(resolve('light', 'gray')).toMatchObject({
      background: 'color-mix(in srgb, var(--ae-fg) 8%, transparent)',
      color: 'var(--ae-neutral-tint-fg, var(--ae-fg-muted))',
    });
    expect(resolve('light', 'teal').color).toBe('var(--mantine-color-teal-text)');
    expect(resolve('light', 'red').background).toBe('var(--ae-error-bg)');
    expect(resolve('default', 'gray')).toMatchObject({
      background: 'var(--ae-control-surface-bg, transparent)',
      hover: 'var(--ae-control-surface-bg, color-mix(in srgb, var(--ae-fg) 8%, transparent))',
    });
  });

  it('answers the pointer on tinted and destructive buttons by the share a look sets', () => {
    const mix = (color: string) =>
      `color-mix(in srgb, ${color}, var(--ae-fg) var(--ae-tint-hover-mix, 0%))`;
    expect(resolve('light', 'red').hover).toBe(mix('var(--ae-error-bg)'));
    expect(resolve('filled', 'red').hover).toBe(mix('var(--ae-danger-fill)'));
  });

  it('draws the tile variant from the tile tokens', () => {
    expect(resolve('tile', 'gray')).toMatchObject({
      background: 'var(--ae-tile-bg)',
      color: 'var(--ae-fg-muted)',
    });
  });

  it('renders subtle gray as a muted text button', () => {
    expect(resolve('subtle', 'gray')).toMatchObject({
      background: 'transparent',
      hover: 'color-mix(in srgb, var(--ae-fg) 8%, transparent)',
      color: 'var(--ae-fg-muted)',
      hoverColor: 'var(--ae-fg)',
    });
  });
});

describe('theme/createAiKitTheme', () => {
  it('sets the standard theme fields of the kit language', () => {
    const override = createAiKitTheme();
    expect(override.fontWeights).toEqual({ medium: '500' });
    expect(override.cursorType).toBe('pointer');
    expect(override.autoContrast).toBe(true);
    expect(override.respectReducedMotion).toBe(true);
    expect(override.activeClassName).toBe('active');
    expect(Object.keys(override.components ?? {})).toEqual(
      expect.arrayContaining([
        'Button',
        'Badge',
        'Alert',
        'Modal',
        'Drawer',
        'TextInput',
        'Stepper',
        'Kbd',
      ]),
    );
  });

  it('merges overrides over the kit theme and keeps host values in a global setup', () => {
    const merged = createAiKitTheme({
      primaryColor: 'violet',
      components: { Badge: { defaultProps: { size: 'lg' } } },
    });
    expect(merged.primaryColor).toBe('violet');
    expect(merged.components?.Badge?.vars).toBeDefined();
    expect(mergeAiKitTheme({ defaultRadius: 'lg' }).defaultRadius).toBe('lg');
  });

  it('glides floating indicators on the kit curve unless a duration is passed', () => {
    const vars = createAiKitTheme().components?.FloatingIndicator?.vars as (
      theme: unknown,
      props: Record<string, unknown>,
    ) => { root: Record<string, string> };
    expect(vars({}, {}).root).toEqual({ '--transition-duration': '320ms' });
    expect(vars({}, { transitionDuration: 100 }).root).toEqual({});
    expect(vars({}, { unstyled: true }).root).toEqual({});
  });

  it('reads the segmented track radius from its token and glides the indicator in 320ms unless a duration is passed', () => {
    const vars = createAiKitTheme().components?.SegmentedControl?.vars as (
      theme: unknown,
      props: Record<string, unknown>,
    ) => { root: Record<string, string> };
    expect(vars({}, {}).root).toMatchObject({
      '--sc-radius': 'var(--ae-segmented-radius, var(--ae-row-radius))',
      '--sc-shadow': 'none',
      '--sc-transition-duration': '320ms',
    });
    expect(vars({}, { transitionDuration: 100 }).root).not.toHaveProperty(
      '--sc-transition-duration',
    );
    expect(vars({}, { unstyled: true }).root).toEqual({});
  });

  it('reads the size of a segmented option, a badge, a progress bar and a tile from tokens a look may set', () => {
    type Vars = (
      theme: unknown,
      props: Record<string, unknown>,
    ) => { root: Record<string, string> };
    const components = createAiKitTheme().components ?? {};
    expect((components.SegmentedControl?.vars as Vars)({}, {}).root).toMatchObject({
      '--sc-font-size': 'var(--ae-segmented-font-size, var(--ae-font-size-xs))',
      '--sc-padding':
        'var(--ae-segmented-label-padding, calc(0.25rem * var(--mantine-scale)) calc(0.5rem * var(--mantine-scale)))',
    });
    expect((components.Badge?.vars as Vars)({}, {}).root).toMatchObject({
      '--badge-height': 'var(--ae-badge-height, var(--ae-control-height-xs))',
      '--badge-radius': 'var(--ae-badge-radius, var(--ae-control-radius))',
    });
    expect((components.Badge?.vars as Vars)({}, { size: 'xs' }).root).toMatchObject({
      '--badge-height':
        'var(--ae-badge-height-xs, var(--ae-badge-height, var(--ae-control-height-xs)))',
      '--badge-fz':
        'var(--ae-badge-font-size-xs, var(--ae-badge-font-size, var(--ae-font-size-xs)))',
      '--badge-radius':
        'var(--ae-badge-radius-xs, var(--ae-badge-radius, var(--ae-control-radius)))',
    });
    expect((components.Progress?.vars as Vars)({}, {}).root).toEqual({
      '--progress-size': 'var(--ae-progress-size, calc(0.25rem * var(--mantine-scale)))',
    });
    expect((components.ThemeIcon?.vars as Vars)({}, { variant: 'tile' }).root).toEqual({
      '--ti-size': 'var(--ae-tile-size)',
      '--ti-radius': 'var(--ae-tile-radius)',
    });
    expect((components.ThemeIcon?.vars as Vars)({}, { variant: 'tile', size: 32 }).root).toEqual({
      '--ti-radius': 'var(--ae-tile-radius)',
    });
    expect((components.ThemeIcon?.vars as Vars)({}, { variant: 'light' }).root).toEqual({});
  });
});

describe('theme/isAiKitThemed', () => {
  it('themes components with their own classes and skips explicit opt-outs', () => {
    expect(isAiKitThemed({})).toBe(true);
    expect(isAiKitThemed({ className: 'x', classNames: { root: 'x' } })).toBe(true);
    expect(isAiKitThemed({ unstyled: true })).toBe(false);
    expect(isAiKitThemed({ variant: 'unstyled' })).toBe(false);
    expect(isAiKitThemed({ 'data-ai-kit-unstyled': true })).toBe(false);
  });
});

describe('theme/create-ai-kit-theme overlays and touch', () => {
  const css = readFileSync(join(__dirname, 'ai-kit-theme.module.css'), 'utf8');

  it('names the close button of every modal unless the modal names it itself', () => {
    expect(theme.components.Modal.defaultProps).toMatchObject({
      closeButtonProps: { 'aria-label': 'Close' },
    });
  });

  it('names the close button of every drawer unless the drawer names it itself', () => {
    expect(theme.components.Drawer.defaultProps).toMatchObject({
      closeButtonProps: { 'aria-label': 'Close' },
    });
  });

  it('opens a Modern modal as a bottom sheet on touch, except full screen', () => {
    const sheet = css.slice(
      css.indexOf('@media (pointer: coarse) {\n  :global(.ae-look-modern) .modalInner'),
    );
    expect(sheet).toMatch(/\.modalInner:where\(:not\(\[data-full-screen\] \*\)\)/);
    expect(sheet).toMatch(/animation: ae-sheet-in 320ms var\(--ae-ease\)/);
  });

  it('lays NumberInput steppers side by side at 40px on touch', () => {
    expect(css).toMatch(/--ni-right-section-width-sm: rem\(80px\)/);
    expect(css).toMatch(/\.numberControls \{\s*flex-direction: row;/);
  });
});
