import {
  defaultCssVariablesResolver,
  getPrimaryContrastColor,
  getPrimaryShade,
  toRgba,
  type MantineColorScheme,
  type MantineColorShade,
  type MantineTheme,
  type MantineThemeOverride,
} from '@mantine/core';
import { contrastRatio, TEXT_CONTRAST } from './color-contrast';
import { AE_COMPONENT_TOKENS } from './component-tokens';
import type { AeTokenOverrides } from './tokens';

/**
 * Accents offered by the customizer, with the primary shade per scheme. Every entry passes the
 * contrast checks in `ai-kit-contrast.test.ts`: text on the fill and on its hover ≥ 4.5:1,
 * tinted text on the kit background ≥ 4.5:1, fill against the background ≥ 3:1.
 */
export const AI_KIT_ACCENT_SHADES = {
  gray: { light: 8, dark: 4 },
  blue: { light: 8, dark: 8 },
  indigo: { light: 7, dark: 7 },
  violet: { light: 7, dark: 6 },
  grape: { light: 7, dark: 7 },
  pink: { light: 7, dark: 7 },
} as const;

export const AI_KIT_ACCENTS = Object.keys(AI_KIT_ACCENT_SHADES) as AiKitAccent[];
export const AI_KIT_RADII = ['sharp', 'default', 'round'] as const;
export const AI_KIT_DENSITIES = ['default', 'compact'] as const;
export const AI_KIT_COLOR_SCHEMES = ['light', 'dark', 'auto'] as const;
export const AI_KIT_LOOKS = ['default', 'modern'] as const;

/** Class that switches a subtree to the `modern` look; `AiKitProvider look="modern"` adds it */
export const AI_KIT_LOOK_MODERN_CLASS = 'ae-look-modern';

/** Class of a provider root whose look is not based on `modern`; rules of `modern` stop at it */
export const AI_KIT_LOOK_DEFAULT_CLASS = 'ae-look-default';

/** Class of the wrapper of a nested `AiKitProvider`: `vars.module.css` restores every kit token on it */
export const AI_KIT_RESET_CLASS = 'ae-kit-reset';

/**
 * Class of a provider root and its portals when the kit theme changes a Mantine scale:
 * `vars.module.css` declares the tokens derived from those scales on it again
 */
export const AI_KIT_SCALES_CLASS = 'ae-kit-scales';

/**
 * Mantine variables the tokens of the `ae-kit-scales` rule in `vars.module.css` are derived from;
 * `tokens.test.ts` keeps the list equal to what that rule reads
 */
export const AI_KIT_SCALE_SOURCES: readonly string[] = [
  '--mantine-font-family-monospace',
  '--mantine-font-size-md',
  '--mantine-font-size-sm',
  '--mantine-font-size-xs',
  '--mantine-radius-lg',
  '--mantine-radius-sm',
  '--mantine-scale',
];

/** Whether the variables of a kit subtree change a Mantine scale that kit tokens are derived from */
export function changesMantineScales(variables: AiKitCssVariables): boolean {
  return AI_KIT_SCALE_SOURCES.some((name) => name in variables.variables);
}

/**
 * Stylesheet that unsets every component token on the wrapper of a nested provider, so components
 * inside read the fallback of the Default look again. The selector has no specificity: a look that
 * assigns the token on its own element wins.
 */
export function buildAiKitComponentTokenResetCss(): string {
  const reset = Object.keys(AE_COMPONENT_TOKENS)
    .map((name) => `--ae-${name}:initial;`)
    .join('');
  return `:where(.${AI_KIT_RESET_CLASS}){${reset}}`;
}

export type AiKitAccent = keyof typeof AI_KIT_ACCENT_SHADES;
export type AiKitRadius = (typeof AI_KIT_RADII)[number];
export type AiKitDensity = (typeof AI_KIT_DENSITIES)[number];
export type AiKitLook = (typeof AI_KIT_LOOKS)[number];
/** A built-in look or the `name` of a look passed to `AiKitProvider looks` */
export type AiKitLookName = AiKitLook | (string & {});

/** Shape of a look name: lowercase letters, digits and dashes, starting with a letter */
export const AI_KIT_LOOK_NAME_PATTERN = /^[a-z][a-z0-9-]{0,39}$/;

export function isAiKitLookName(value: unknown): value is AiKitLookName {
  return typeof value === 'string' && AI_KIT_LOOK_NAME_PATTERN.test(value);
}

/** `theme.defaultRadius` behind each radius step */
export const AI_KIT_RADIUS_KEYS: Record<AiKitRadius, 'xs' | 'md' | 'lg'> = {
  sharp: 'xs',
  default: 'md',
  round: 'lg',
};

export interface AiKitThemeSettings {
  /** Sets `theme.primaryColor` and `theme.primaryShade`; unset keeps the host primary color */
  accent?: AiKitAccent;
  /** Sets `theme.defaultRadius` (`sharp` → xs, `default` → md, `round` → lg); kit radii follow it */
  radius?: AiKitRadius;
  /** Kit control heights and paddings; `default` matches the original chat surface */
  density?: AiKitDensity;
  /** `modern` draws cards with a hairline shadow instead of a border, uses translucent text colors and softer appear motion; `default` keeps the bordered look; any other value selects a look from `AiKitProvider looks` by its `name` */
  look?: AiKitLookName;
  /** Applied through Mantine `useMantineColorScheme`, so it changes the color scheme of the whole app */
  colorScheme?: MantineColorScheme;
}

export interface AiKitRadii {
  /** Composer, user message and info bar */
  surface: string;
  /** Cards and dropdowns */
  card: string;
  /** Error and warning cards */
  notice: string;
  /** Menu options, picker triggers, inputs */
  row: string;
  /** Buttons and badges */
  control: string;
}

export interface AiKitControlHeights {
  xs: string;
  sm: string;
  md: string;
  row: string;
}

/** Kit settings kept in `theme.other.aiKit` */
export interface AiKitThemeOther {
  density: AiKitDensity;
  radii: AiKitRadii;
  controlHeights: AiKitControlHeights;
  contextPadding: string;
  userMessagePadding: { x: string; y: string };
}

declare module '@mantine/core' {
  export interface MantineThemeOther {
    aiKit?: Partial<AiKitThemeOther>;
  }
}

export const AI_KIT_DEFAULT_DENSITY: AiKitDensity = 'default';

const px = (value: number) => `calc(${value / 16}rem * var(--mantine-scale))`;

type RadiusKey = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const RADII: Record<RadiusKey, AiKitRadii> = {
  xs: { surface: px(8), card: px(6), notice: px(4), row: px(4), control: px(2) },
  sm: { surface: px(12), card: px(8), notice: px(6), row: px(4), control: px(3) },
  md: {
    surface: 'var(--mantine-radius-lg)',
    card: px(10),
    notice: px(8),
    row: px(6),
    control: 'var(--mantine-radius-sm)',
  },
  lg: { surface: px(22), card: px(14), notice: px(10), row: px(8), control: px(6) },
  xl: { surface: px(24), card: px(16), notice: px(12), row: px(10), control: px(7) },
};

const RADIUS_KEYS = new Set<string>(['xs', 'sm', 'md', 'lg', 'xl']);

type DensityValues = Pick<
  AiKitThemeOther,
  'controlHeights' | 'contextPadding' | 'userMessagePadding'
>;

const DENSITY: Record<AiKitDensity, DensityValues> = {
  default: {
    controlHeights: { xs: px(20), sm: px(24), md: px(28), row: px(28) },
    contextPadding: px(10),
    userMessagePadding: { x: px(14), y: px(6) },
  },
  compact: {
    controlHeights: { xs: px(20), sm: px(22), md: px(24), row: px(24) },
    contextPadding: px(8),
    userMessagePadding: { x: px(12), y: px(4) },
  },
};

export function isAiKitAccent(value: unknown): value is AiKitAccent {
  return typeof value === 'string' && Object.hasOwn(AI_KIT_ACCENT_SHADES, value);
}

export function isAiKitRadius(value: unknown): value is AiKitRadius {
  return (AI_KIT_RADII as readonly unknown[]).includes(value);
}

/** Theme override that expresses the settings with standard theme fields and `theme.other.aiKit` */
export function getAiKitSettingsTheme(settings: AiKitThemeSettings): MantineThemeOverride {
  const override: MantineThemeOverride = {};
  if (settings.accent && isAiKitAccent(settings.accent)) {
    override.primaryColor = settings.accent;
    override.primaryShade = { ...AI_KIT_ACCENT_SHADES[settings.accent] };
  }
  if (settings.radius && isAiKitRadius(settings.radius)) {
    override.defaultRadius = AI_KIT_RADIUS_KEYS[settings.radius];
  }
  if (settings.density) {
    override.other = { aiKit: { density: settings.density } };
  }
  return override;
}

/** Kit values of a theme: radii follow `theme.defaultRadius`, heights follow the density; explicit `theme.other.aiKit` values win */
export function getAiKitOther(theme: MantineTheme): AiKitThemeOther {
  const custom = theme.other?.aiKit ?? {};
  const density = custom.density ?? AI_KIT_DEFAULT_DENSITY;
  const radiusKey: RadiusKey = RADIUS_KEYS.has(String(theme.defaultRadius))
    ? (theme.defaultRadius as RadiusKey)
    : 'md';
  const densityValues = Object.hasOwn(DENSITY, density) ? DENSITY[density] : DENSITY.default;
  return {
    density,
    radii: { ...RADII[radiusKey], ...custom.radii },
    controlHeights: { ...densityValues.controlHeights, ...custom.controlHeights },
    contextPadding: custom.contextPadding ?? densityValues.contextPadding,
    userMessagePadding: { ...densityValues.userMessagePadding, ...custom.userMessagePadding },
  };
}

export function getAiKitTokens(other: AiKitThemeOther): AeTokenOverrides {
  return {
    radius: other.radii.surface,
    'message-radius': other.radii.surface,
    'input-radius': other.radii.surface,
    'message-radius-inner': `calc(${other.radii.surface} - var(--ae-message-radius-inner-offset))`,
    'tool-radius': other.radii.card,
    'notice-radius': other.radii.notice,
    'row-radius': other.radii.row,
    'control-radius': other.radii.control,
    'control-height-xs': other.controlHeights.xs,
    'control-height-sm': other.controlHeights.sm,
    'control-height-md': other.controlHeights.md,
    'row-height': other.controlHeights.row,
    'context-padding': other.contextPadding,
    'user-message-x': other.userMessagePadding.x,
    'user-message-y': other.userMessagePadding.y,
  };
}

/** Mantine CSS variables re-pointed at kit tokens inside the kit subtree, so stock components pick up kit surfaces */
export const AI_KIT_SURFACE_VARIABLES: Record<string, string> = {
  '--mantine-color-body': 'var(--ae-bg)',
  '--mantine-color-text': 'var(--ae-fg)',
  '--mantine-color-dimmed': 'var(--ae-fg-muted)',
  '--mantine-color-placeholder': 'var(--ae-input-placeholder)',
  '--mantine-color-default': 'var(--ae-bg)',
  '--mantine-color-default-hover': 'color-mix(in srgb, var(--ae-fg) 6%, transparent)',
  '--mantine-color-default-color': 'var(--ae-fg)',
  '--mantine-color-default-border': 'var(--ae-border)',
};

/**
 * `--ae-*` tokens that reference primary color variables. Custom properties resolve `var()` where
 * they are declared, so the root declarations keep the host color and must be repeated on the subtree.
 */
export const AI_KIT_PRIMARY_TOKENS: Record<string, string> = {
  '--ae-primary': 'var(--mantine-primary-color-filled)',
  '--ae-primary-hover': 'var(--mantine-primary-color-filled-hover)',
  '--ae-primary-contrast': 'var(--mantine-primary-color-contrast)',
  '--ae-send-button-bg': 'var(--ae-primary)',
  '--ae-send-button-color': 'var(--ae-primary-contrast)',
};

export interface AiKitCssVariables {
  variables: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
}

function diff(host: Record<string, string>, kit: Record<string, string>) {
  return Object.fromEntries(Object.entries(kit).filter(([name, value]) => host[name] !== value));
}

const TINT = {
  light: { surface: 'rgb(240, 240, 240)', share: 0.15, toward: 'rgb(0, 0, 0)' },
  dark: { surface: 'rgb(46, 46, 46)', share: 0.2, toward: 'rgb(255, 255, 255)' },
} as const;
const MIX_STEP = 0.05;
const MANTINE_DARK_TEXT_SHADE = 4;

type Scheme = 'light' | 'dark';

function mixColors(from: string, to: string, share: number): string {
  const a = toRgba(from);
  const b = toRgba(to);
  const mix = (x: number, y: number) => Math.round(x + (y - x) * share);
  return `rgb(${mix(a.r, b.r)}, ${mix(a.g, b.g)}, ${mix(a.b, b.b)})`;
}

function readsOnTint(color: string, scheme: Scheme): boolean {
  const { surface, share } = TINT[scheme];
  return contrastRatio(color, mixColors(surface, color, share)) >= TEXT_CONTRAST;
}

function closestReadable(start: string, end: string, scheme: Scheme): string | undefined {
  for (let share = MIX_STEP; share < 1; share += MIX_STEP) {
    const color = mixColors(start, end, share);
    if (readsOnTint(color, scheme)) {
      return color;
    }
  }
  return undefined;
}

function readableTextColor(name: string, shades: readonly string[], from: number, scheme: Scheme) {
  const step = scheme === 'light' ? 1 : -1;
  for (let index = from; index >= 0 && index <= 9; index += step) {
    if (!readsOnTint(shades[index], scheme)) {
      continue;
    }
    if (index === from) {
      return undefined;
    }
    return (
      closestReadable(shades[index - step], shades[index], scheme) ??
      `var(--mantine-color-${name}-${index})`
    );
  }
  const last = shades[scheme === 'light' ? 9 : 0];
  return closestReadable(last, TINT[scheme].toward, scheme) ?? TINT[scheme].toward;
}

/**
 * `--mantine-color-{name}-text` of every palette color in each scheme, moved from the Mantine
 * shade only as far as it takes to read at 4.5:1 on a surface tinted with the same color: badges,
 * `light` buttons and `c="green"` text. Colors that already read are left out.
 */
export function getAiKitReadableTextColors(
  theme: MantineTheme,
): Record<Scheme, Record<string, string>> {
  const result: Record<Scheme, Record<string, string>> = { light: {}, dark: {} };
  const from = { light: getPrimaryShade(theme, 'light'), dark: MANTINE_DARK_TEXT_SHADE };
  for (const [name, shades] of Object.entries(theme.colors)) {
    if (name === 'dark' || !shades) {
      continue;
    }
    for (const scheme of ['light', 'dark'] as const) {
      const color = readableTextColor(name, shades, from[scheme], scheme);
      if (color) {
        result[scheme][`--mantine-color-${name}-text`] = color;
      }
    }
  }
  return result;
}

function readableFillShade(theme: MantineTheme, scheme: Scheme): MantineColorShade {
  const shade = getPrimaryShade(theme, scheme);
  if (getPrimaryContrastColor(theme, scheme) !== 'var(--mantine-color-white)') {
    return shade;
  }
  const palette = theme.colors[theme.primaryColor];
  const reads = (index: number) =>
    contrastRatio(palette[index], theme.white) >= TEXT_CONTRAST &&
    contrastRatio(palette[index === 9 ? 8 : index + 1], theme.white) >= TEXT_CONTRAST;
  let next = shade;
  while (next < 9 && !reads(next)) {
    next += 1;
  }
  return reads(next) ? (next as MantineColorShade) : shade;
}

/**
 * `--ae-button-fill` and its hover for a primary shade that does not carry white text at 4.5:1,
 * as with the Mantine default blue-6. Only a filled primary Button reads them, so status dots,
 * switches, loaders and progress keep the host shade.
 */
export function getAiKitReadableButtonFill(
  theme: MantineTheme,
): Record<Scheme, Record<string, string>> {
  const result: Record<Scheme, Record<string, string>> = { light: {}, dark: {} };
  for (const scheme of ['light', 'dark'] as const) {
    const shade = readableFillShade(theme, scheme);
    if (shade !== getPrimaryShade(theme, scheme)) {
      const color = (index: number) => `var(--mantine-color-${theme.primaryColor}-${index})`;
      result[scheme]['--ae-button-fill'] = color(shade);
      result[scheme]['--ae-button-fill-hover'] = color(shade === 9 ? 8 : shade + 1);
    }
  }
  return result;
}

/**
 * CSS variables the kit subtree needs on top of the host ones: the Mantine variables that differ
 * between the host theme and the kit theme (Mantine writes them only at the document root),
 * kit surfaces, and `--ae-*` tokens that differ from the defaults of `vars.module.css`.
 */
export function getAiKitCssVariables(
  hostTheme: MantineTheme,
  kitTheme: MantineTheme,
  tokens?: AeTokenOverrides,
): AiKitCssVariables {
  const host = defaultCssVariablesResolver(hostTheme) as AiKitCssVariables;
  const kit = defaultCssVariablesResolver(kitTheme) as AiKitCssVariables;
  const defaults = getAiKitTokens(getAiKitOther({ ...kitTheme, defaultRadius: 'md', other: {} }));
  const kitTokens = getAiKitTokens(getAiKitOther(kitTheme));
  const tokenVariables = Object.fromEntries(
    Object.entries({
      ...diff(defaults as Record<string, string>, kitTokens as Record<string, string>),
      ...tokens,
    })
      .filter(([, value]) => value !== undefined && value !== '')
      .map(([name, value]) => [`--ae-${name}`, String(value)]),
  );
  const primaryChanged = Object.keys({
    ...diff(host.variables, kit.variables),
    ...diff(host.light, kit.light),
    ...diff(host.dark, kit.dark),
  }).some(
    (name) =>
      name.startsWith('--mantine-primary-color') ||
      name.startsWith(`--mantine-color-${kitTheme.primaryColor}-filled`),
  );
  if (primaryChanged) {
    Object.assign(tokenVariables, {
      ...AI_KIT_PRIMARY_TOKENS,
      '--ae-accent': `var(--mantine-color-${kitTheme.primaryColor}-filled)`,
      ...tokenVariables,
    });
  }
  const textColors = getAiKitReadableTextColors(kitTheme);
  const anchor = textColors.light[`--mantine-color-${kitTheme.primaryColor}-text`];
  const readable = {
    light: anchor ? { ...textColors.light, '--mantine-color-anchor': anchor } : textColors.light,
    dark: textColors.dark,
  };
  const primaryAliases = primaryChanged
    ? Object.fromEntries(
        Object.entries(kit.variables).filter(([name]) =>
          name.startsWith('--mantine-primary-color'),
        ),
      )
    : {};
  const light = { ...diff(host.light, kit.light), ...readable.light };
  const dark = { ...diff(host.dark, kit.dark), ...readable.dark };
  for (const name of Object.keys({ ...light, ...dark })) {
    light[name] = readable.light[name] ?? kit.light[name];
    dark[name] = readable.dark[name] ?? kit.dark[name];
  }
  if (primaryChanged) {
    for (const [scheme, values] of [
      ['light', light],
      ['dark', dark],
    ] as const) {
      const contrast = kit[scheme]['--mantine-primary-color-contrast'];
      if (contrast) {
        values['--mantine-primary-color-contrast'] = contrast;
      }
    }
  }
  if (primaryChanged && tokens?.['accent-contrast'] === undefined) {
    light['--ae-accent-contrast'] = kit.light['--mantine-primary-color-contrast'];
    dark['--ae-accent-contrast'] = kit.dark['--mantine-primary-color-contrast'];
  }
  return {
    variables: {
      ...diff(host.variables, kit.variables),
      ...primaryAliases,
      ...AI_KIT_SURFACE_VARIABLES,
      ...tokenVariables,
    },
    light,
    dark,
  };
}

const VARIABLE_NAME = /^--[a-zA-Z0-9_-]+$/;
const UNSAFE_CSS =
  /[;{}<>\\@\u0000-\u001f]|\/\*|\*\/|(?:url|expression|image-set|image|cross-fade|element|src|paint|attr)\s*\(/i;
const QUOTE = /["']/;
const FONT_VARIABLE = /font/;
const MAX_CSS_VALUE = 300;

function isBalanced(value: string): boolean {
  let depth = 0;
  for (const char of value) {
    depth += char === '(' ? 1 : char === ')' ? -1 : 0;
    if (depth < 0) {
      return false;
    }
  }
  const quotes = (mark: string) => value.split(mark).length - 1;
  return depth === 0 && quotes('"') % 2 === 0 && quotes("'") % 2 === 0;
}

export interface SafeCssValueOptions {
  /** Allows quoted strings, which only a font family needs */
  quotes?: boolean;
}

/**
 * Whether a string can be written as a CSS value without leaving its declaration or loading
 * anything: no function that takes a resource, no escapes and, unless `quotes` is set, no strings
 */
export function isSafeCssValue(value: unknown, options: SafeCssValueOptions = {}): value is string {
  return (
    typeof value === 'string' &&
    value.trim() !== '' &&
    value.length <= MAX_CSS_VALUE &&
    !UNSAFE_CSS.test(value) &&
    (options.quotes === true || !QUOTE.test(value)) &&
    isBalanced(value)
  );
}

function declarations(values: Record<string, string>): string {
  return Object.entries(values)
    .map(([name, value]) => [name, String(value).replace(/[;{}<>]/g, '')])
    .filter(
      ([name, value]) =>
        VARIABLE_NAME.test(name) &&
        !UNSAFE_CSS.test(value) &&
        (FONT_VARIABLE.test(name) || !QUOTE.test(value)) &&
        isBalanced(value),
    )
    .map(([name, value]) => `${name}:${value};`)
    .join('');
}

/** Stylesheet that sets the variables on every element with the scope class, per color scheme */
export function buildAiKitScopedCss(scope: string, vars: AiKitCssVariables): string {
  return [
    Object.keys(vars.variables).length ? `.${scope}{${declarations(vars.variables)}}` : '',
    Object.keys(vars.light).length
      ? `[data-mantine-color-scheme='light'] .${scope}{${declarations(vars.light)}}`
      : '',
    Object.keys(vars.dark).length
      ? `[data-mantine-color-scheme='dark'] .${scope}{${declarations(vars.dark)}}`
      : '',
  ].join('');
}

export function sanitizeAiKitSettings(value: unknown): AiKitThemeSettings {
  if (!value || typeof value !== 'object') {
    return {};
  }
  const raw = value as Record<string, unknown>;
  const settings: AiKitThemeSettings = {};
  if (isAiKitAccent(raw.accent)) {
    settings.accent = raw.accent;
  }
  if (isAiKitRadius(raw.radius)) {
    settings.radius = raw.radius;
  }
  if ((AI_KIT_DENSITIES as readonly unknown[]).includes(raw.density)) {
    settings.density = raw.density as AiKitDensity;
  }
  if (isAiKitLookName(raw.look)) {
    settings.look = raw.look;
  }
  if ((AI_KIT_COLOR_SCHEMES as readonly unknown[]).includes(raw.colorScheme)) {
    settings.colorScheme = raw.colorScheme as MantineColorScheme;
  }
  return settings;
}

export function readAiKitSettings(key: string | undefined): AiKitThemeSettings {
  if (!key) {
    return {};
  }
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? sanitizeAiKitSettings(JSON.parse(stored)) : {};
  } catch {
    return {};
  }
}

export function writeAiKitSettings(key: string | undefined, settings: AiKitThemeSettings): boolean {
  if (!key) {
    return false;
  }
  try {
    if (Object.keys(settings).length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(settings));
    }
    return true;
  } catch {
    return false;
  }
}

/** Mantine primary variables the `modern` look sets in the stylesheet, where the theme diff does not see them */
export const AI_KIT_MODERN_PRIMARY_VARIABLES = [
  '--mantine-primary-color-filled',
  '--mantine-primary-color-filled-hover',
  '--mantine-primary-color-contrast',
] as const;

/** Mantine type scale the `modern` look sets in the stylesheet; a nested provider gets the host values back */
export const AI_KIT_MODERN_SCALE_VARIABLES = [
  '--mantine-font-size-sm',
  '--mantine-line-height-sm',
] as const;

export interface AiKitHostCssVariablesOptions {
  /** The active look is `modern` or extends it: its stylesheet primary is restored from the host theme for both schemes */
  modern?: boolean;
}

/** Host values of the Mantine variables the kit re-declares, for host UI rendered inside the kit subtree */
export function getAiKitHostCssVariables(
  hostTheme: MantineTheme,
  kitVariables: AiKitCssVariables,
  { modern = false }: AiKitHostCssVariablesOptions = {},
): AiKitCssVariables {
  const host = defaultCssVariablesResolver(hostTheme) as AiKitCssVariables;
  const names = [
    ...new Set([
      ...Object.keys({ ...kitVariables.variables, ...kitVariables.light }),
      ...(modern ? [...AI_KIT_MODERN_PRIMARY_VARIABLES, ...AI_KIT_MODERN_SCALE_VARIABLES] : []),
    ]),
  ].filter((name) => name.startsWith('--mantine-'));
  const pick = (source: Record<string, string>) =>
    Object.fromEntries(names.filter((name) => name in source).map((name) => [name, source[name]]));
  const primary =
    modern || '--ae-primary' in kitVariables.variables
      ? {
          ...AI_KIT_PRIMARY_TOKENS,
          '--ae-accent': 'var(--mantine-primary-color-filled)',
          '--ae-accent-contrast': 'var(--mantine-primary-color-contrast)',
        }
      : {};
  const variables: Record<string, string> = { ...pick(host.variables), ...primary };
  if (!modern) {
    return { variables, light: pick(host.light), dark: pick(host.dark) };
  }
  const restored = new Set<string>([
    ...AI_KIT_MODERN_PRIMARY_VARIABLES,
    ...Object.keys(AI_KIT_PRIMARY_TOKENS),
  ]);
  const perScheme = Object.fromEntries(
    Object.entries(variables).filter(([name]) => restored.has(name)),
  );
  return {
    variables,
    light: { ...perScheme, ...pick(host.light) },
    dark: { ...perScheme, ...pick(host.dark) },
  };
}
