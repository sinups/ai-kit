import { DEFAULT_THEME, mergeMantineTheme } from '@mantine/core';
import {
  buildAiKitComponentTokenResetCss,
  buildAiKitScopedCss,
  getAiKitCssVariables,
  getAiKitHostCssVariables,
  getAiKitOther,
  getAiKitSettingsTheme,
  readAiKitSettings,
  sanitizeAiKitSettings,
  writeAiKitSettings,
} from './ai-kit-settings';
import { AE_COMPONENT_TOKENS } from './component-tokens';
import { createAiKitTheme } from './create-ai-kit-theme';

const host = mergeMantineTheme(DEFAULT_THEME, {});
const kit = (settings = {}) =>
  mergeMantineTheme(host, createAiKitTheme(getAiKitSettingsTheme(settings)));

describe('theme/getAiKitSettingsTheme', () => {
  it('writes settings to standard theme fields', () => {
    expect(getAiKitSettingsTheme({})).toEqual({});
    expect(
      getAiKitSettingsTheme({ accent: 'violet', radius: 'round', density: 'compact' }),
    ).toEqual({
      primaryColor: 'violet',
      primaryShade: { light: 7, dark: 6 },
      defaultRadius: 'lg',
      other: { aiKit: { density: 'compact' } },
    });
    expect(getAiKitSettingsTheme({ radius: 'default' }).defaultRadius).toBe('md');
  });
});

describe('theme/getAiKitOther', () => {
  it('matches the original chat surface for the Mantine default radius and default density', () => {
    const other = getAiKitOther(host);
    expect(other.radii).toMatchObject({
      card: 'calc(0.625rem * var(--mantine-scale))',
      row: 'calc(0.375rem * var(--mantine-scale))',
    });
    expect(other.controlHeights.md).toBe('calc(1.75rem * var(--mantine-scale))');
  });

  it('follows defaultRadius and lets theme.other.aiKit override values', () => {
    const theme = mergeMantineTheme(host, {
      defaultRadius: 'xl',
      other: { aiKit: { density: 'compact', radii: { card: '0px' } } },
    });
    const other = getAiKitOther(theme);
    expect(other.radii.control).toBe('calc(0.4375rem * var(--mantine-scale))');
    expect(other.radii.card).toBe('0px');
    expect(other.controlHeights.md).toBe('calc(1.5rem * var(--mantine-scale))');
  });
});

describe('theme/getAiKitCssVariables', () => {
  it('re-declares only the Mantine variables the kit theme changes, plus kit surfaces', () => {
    const vars = getAiKitCssVariables(host, kit());
    expect(vars.variables['--mantine-font-weight-medium']).toBe('500');
    expect(vars.variables['--mantine-cursor-type']).toBe('pointer');
    expect(vars.variables['--mantine-color-dimmed']).toBe('var(--ae-fg-muted)');
    expect(vars.variables['--mantine-primary-color-filled']).toBeUndefined();
    expect(Object.keys(vars.variables).some((name) => name.startsWith('--ae-'))).toBe(false);
  });

  it('points primary variables at the accent with a contrast color per scheme', () => {
    const vars = getAiKitCssVariables(host, kit({ accent: 'violet' }));
    expect(vars.variables['--mantine-primary-color-filled']).toBe(
      'var(--mantine-color-violet-filled)',
    );
    expect(vars.light['--mantine-color-violet-filled']).toBe('var(--mantine-color-violet-7)');
    expect(vars.dark['--mantine-color-violet-filled']).toBe('var(--mantine-color-violet-6)');
    expect(vars.variables['--ae-primary']).toBe('var(--mantine-primary-color-filled)');
    expect(vars.variables['--ae-send-button-bg']).toBe('var(--ae-primary)');
    expect(vars.variables['--ae-accent']).toBe('var(--mantine-color-violet-filled)');
    expect(vars.light['--ae-accent-contrast']).toBe('var(--mantine-color-white)');
    expect(vars.dark['--ae-accent-contrast']).toBe('var(--mantine-color-white)');
  });

  it('re-declares the primary contrast per scheme, so Modern ink text does not stay on the accent', () => {
    const vars = getAiKitCssVariables(host, kit({ accent: 'blue' }));
    expect(vars.light['--mantine-primary-color-contrast']).toBe('var(--mantine-color-white)');
    expect(vars.dark['--mantine-primary-color-contrast']).toBe('var(--mantine-color-white)');
    expect(
      getAiKitCssVariables(host, kit()).dark['--mantine-primary-color-contrast'],
    ).toBeUndefined();
  });

  it('adds kit tokens for radius, density and explicit overrides', () => {
    const vars = getAiKitCssVariables(host, kit({ radius: 'sharp', density: 'compact' }), {
      'tool-bg': 'red',
    });
    expect(vars.variables['--ae-control-radius']).toBe('calc(0.125rem * var(--mantine-scale))');
    expect(vars.variables['--ae-message-radius']).toBe(vars.variables['--ae-radius']);
    expect(vars.variables['--ae-row-height']).toBe('calc(1.5rem * var(--mantine-scale))');
    expect(vars.variables['--mantine-radius-default']).toBe(host.radius.xs);
    expect(vars.variables['--ae-tool-bg']).toBe('red');
  });
});

describe('theme/buildAiKitScopedCss', () => {
  it('writes shared variables and per-scheme blocks and strips rule breakers', () => {
    expect(
      buildAiKitScopedCss('s', {
        variables: { '--a': '1;}body{' },
        light: { '--b': 'black' },
        dark: { '--b': 'white' },
      }),
    ).toBe(
      ".s{--a:1body;}[data-mantine-color-scheme='light'] .s{--b:black;}[data-mantine-color-scheme='dark'] .s{--b:white;}",
    );
  });
});

describe('theme/ai-kit-settings settings persistence', () => {
  afterEach(() => window.localStorage.clear());

  it('keeps only valid values', () => {
    expect(
      sanitizeAiKitSettings({
        accent: 'teal',
        radius: 'huge',
        density: 'compact',
        colorScheme: 1,
      }),
    ).toEqual({ density: 'compact' });
    expect(
      sanitizeAiKitSettings({ accent: 'violet', radius: 'round', colorScheme: 'dark' }),
    ).toEqual({
      accent: 'violet',
      radius: 'round',
      colorScheme: 'dark',
    });
    expect(sanitizeAiKitSettings(null)).toEqual({});
  });

  it('round-trips settings and survives broken storage', () => {
    writeAiKitSettings('kit', { radius: 'round' });
    expect(readAiKitSettings('kit')).toEqual({ radius: 'round' });
    writeAiKitSettings('kit', {});
    expect(window.localStorage.getItem('kit')).toBeNull();
    window.localStorage.setItem('kit', '{broken');
    expect(readAiKitSettings('kit')).toEqual({});
  });
});

describe('theme/ai-kit-settings scoped CSS sink', () => {
  it('drops names and values that would leave the declaration and survives non-strings', () => {
    const css = buildAiKitScopedCss('scope', {
      variables: {
        '--ae-bg': 'red',
        '--a:1}body{color:red': 'blue',
        '--ae-fg': 'url(https://example.com/x.png)',
        '--ae-border': 'red /* open',
        '--ae-radius': 4 as unknown as string,
      },
      light: {},
      dark: {},
    });
    expect(css).toBe('.scope{--ae-bg:red;--ae-radius:4;}');
  });
});

describe('theme/getAiKitHostCssVariables', () => {
  const empty = { variables: {}, light: {}, dark: {} };
  const violetHost = mergeMantineTheme(DEFAULT_THEME, { primaryColor: 'violet' });

  it('restores nothing the kit did not change outside the modern look', () => {
    expect(getAiKitHostCssVariables(violetHost, empty)).toEqual(empty);
  });

  it('restores the primary the modern stylesheet sets, per scheme, from the host theme', () => {
    const restored = getAiKitHostCssVariables(violetHost, empty, { modern: true });
    for (const scheme of [restored.light, restored.dark]) {
      expect(scheme).toMatchObject({
        '--mantine-primary-color-filled': 'var(--mantine-color-violet-filled)',
        '--mantine-primary-color-filled-hover': 'var(--mantine-color-violet-filled-hover)',
        '--mantine-primary-color-contrast': 'var(--mantine-color-white)',
        '--ae-primary': 'var(--mantine-primary-color-filled)',
        '--ae-primary-hover': 'var(--mantine-primary-color-filled-hover)',
        '--ae-primary-contrast': 'var(--mantine-primary-color-contrast)',
        '--ae-send-button-bg': 'var(--ae-primary)',
        '--ae-send-button-color': 'var(--ae-primary-contrast)',
      });
    }
    expect(restored.variables['--mantine-primary-color-filled']).toBe(
      'var(--mantine-color-violet-filled)',
    );
  });

  it('restores the type scale the modern stylesheet sets, and nothing of it outside the modern look', () => {
    const restored = getAiKitHostCssVariables(violetHost, empty, { modern: true });
    expect(restored.variables['--mantine-font-size-sm']).toBe(
      'calc(0.875rem * var(--mantine-scale))',
    );
    expect(restored.variables['--mantine-line-height-sm']).toBe('1.45');
    expect(getAiKitHostCssVariables(violetHost, empty).variables).not.toHaveProperty(
      '--mantine-font-size-sm',
    );
  });

  it('writes the restored primary with a selector above the modern token block', () => {
    const css = buildAiKitScopedCss(
      'k-host.k-host',
      getAiKitHostCssVariables(violetHost, empty, { modern: true }),
    );
    expect(css).toMatch(
      /\[data-mantine-color-scheme='light'\] \.k-host\.k-host\{[^}]*--mantine-primary-color-filled:var\(--mantine-color-violet-filled\);/,
    );
    expect(css).toMatch(
      /\[data-mantine-color-scheme='dark'\] \.k-host\.k-host\{[^}]*--ae-send-button-color:var\(--ae-primary-contrast\);/,
    );
  });
});

describe('theme/buildAiKitComponentTokenResetCss', () => {
  it('unsets every component token in one rule without specificity', () => {
    const css = buildAiKitComponentTokenResetCss();
    const body = css.match(/^:where\(\.ae-kit-reset\)\{([^}]*)\}$/)?.[1] ?? '';
    const names = Object.keys(AE_COMPONENT_TOKENS);
    expect(names.length).toBeGreaterThan(0);
    expect(body.split(';').filter(Boolean).sort()).toEqual(
      names.map((name) => `--ae-${name}:initial`).sort(),
    );
  });
});
