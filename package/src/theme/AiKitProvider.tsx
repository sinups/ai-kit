import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  Box,
  mergeMantineTheme,
  mergeThemeOverrides,
  MantineThemeProvider,
  useComputedColorScheme,
  useMantineColorScheme,
  useMantineTheme,
  type MantineTheme,
  type MantineThemeOverride,
} from '@mantine/core';
import {
  buildAiKitScopedCss,
  getAiKitCssVariables,
  getAiKitHostCssVariables,
  getAiKitOther,
  getAiKitReadableButtonFill,
  getAiKitSettingsTheme,
  AI_KIT_LOOK_DEFAULT_CLASS,
  AI_KIT_LOOK_MODERN_CLASS,
  AI_KIT_RESET_CLASS,
  AI_KIT_SCALES_CLASS,
  buildAiKitComponentTokenResetCss,
  changesMantineScales,
  readAiKitSettings,
  writeAiKitSettings,
  type AiKitCssVariables,
  type AiKitThemeOther,
  type AiKitThemeSettings,
} from './ai-kit-settings';
import {
  getAiKitLookCssVariables,
  getAiKitLookTheme,
  parseAiKitLooks,
  type AiKitLookConfig,
  type AiKitTokenValues,
} from './ai-kit-look';
import { AI_KIT_LOOKS } from './ai-kit-settings';
import { AI_KIT_SCOPE_CLASS, createAiKitTheme } from './create-ai-kit-theme';
import classes from './ai-kit-theme.module.css';

export interface AiKitProviderProps extends AiKitThemeSettings {
  /** Overrides applied on top of the kit theme, for example `components.Button.defaultProps` */
  theme?: MantineThemeOverride;
  /** `--ae-*` token values for this subtree, keys without the `--ae-` prefix; they win over settings */
  tokens?: AiKitTokenValues;
  /** Looks defined as data; the `look` setting selects one by its `name`. Each is checked with `validateAiKitLook` and a look with issues is ignored; an unknown name falls back to `default` */
  looks?: readonly AiKitLookConfig[];
  /** localStorage key; when set, changes made through `useAiKitTheme` are saved and restored */
  persistKey?: string;
  /** Kit components; must be rendered inside the host `MantineProvider` */
  children?: React.ReactNode;
}

/** Color scheme in effect: the stored setting with `auto` resolved against the system preference */
export type AiKitResolvedColorScheme = 'light' | 'dark';

/** The stored theme setting, as opposed to the theme currently shown (which a preview can change) */
export interface AiKitThemeSettingValue {
  /** Stored settings: props with the saved changes on top; `colorScheme` may still be `auto` */
  setting: AiKitThemeSettings;
  /** Settings passed as props, the target of `reset` */
  defaults: AiKitThemeSettings;
  /** Merges a partial change into the stored settings and persists it; `undefined` values fall back to the props */
  setSetting: (patch: AiKitThemeSettings) => void;
  /** Drops every stored change */
  reset: () => void;
  /** `setting.colorScheme` with `auto` resolved against the system preference */
  resolvedColorScheme: AiKitResolvedColorScheme;
}

/** Settings shown on top of the stored ones until they are saved or cancelled */
export interface AiKitThemePreviewValue {
  /** Settings previewed on top of the stored ones, `null` while nothing is previewed */
  preview: AiKitThemeSettings | null;
  /** Shows a partial change live without storing it; `null` ends the preview */
  setPreview: (patch: AiKitThemeSettings | null) => void;
  /** Stores the current preview through `setSetting` and ends the preview */
  savePreview: () => void;
  /** Ends the preview and restores the stored settings */
  cancelPreview: () => void;
}

export interface AiKitThemeContextValue extends AiKitThemeSettingValue, AiKitThemePreviewValue {
  /** Effective settings: props with the changes made through `setSettings` and the preview on top */
  settings: AiKitThemeSettings;
  /** Merges a partial change into the settings; `undefined` values fall back to the props */
  setSettings: (patch: AiKitThemeSettings) => void;
  /** Theme of the host `MantineProvider` above the kit */
  hostTheme: MantineTheme;
  /** Class that restores host CSS variables, used by `AiKitHostScope` */
  hostScope: string;
}

const AiKitThemeContext = createContext<AiKitThemeContextValue | null>(null);

interface AiKitNesting {
  settings: AiKitThemeSettings;
  looks: readonly AiKitLookConfig[];
  hostTheme: MantineTheme;
  hostScope: string;
  lookRuns: number;
}

const MAX_LOOK_RUNS = 4;

function plainJsonValue(this: unknown, key: string, value: unknown): unknown {
  const raw = (this as Record<string, unknown>)[key];
  if (typeof raw === 'function' || typeof raw === 'symbol') {
    throw new TypeError(`${key || 'look'} is a ${typeof raw}`);
  }
  if (raw !== null && typeof raw === 'object' && !Array.isArray(raw)) {
    const prototype = Object.getPrototypeOf(raw);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError(`${key || 'look'} is not a plain object`);
    }
    if (typeof (raw as { toJSON?: unknown }).toJSON === 'function') {
      throw new TypeError(`${key || 'look'} defines toJSON`);
    }
  }
  return value;
}

function serializeLooks(looks: unknown): { key: string; issues: string } {
  const items = Array.isArray(looks) ? looks : looks ? [looks] : [];
  const parts: string[] = [];
  const issues: string[] = [];
  items.forEach((item, index) => {
    try {
      const json = JSON.stringify(item, plainJsonValue);
      if (json !== undefined) {
        parts.push(json);
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'not serializable';
      issues.push(`looks[${index}]: the look is not plain JSON data and is ignored (${reason})`);
    }
  });
  return { key: `[${parts.join(',')}]`, issues: issues.join('\n') };
}

const AiKitNestingContext = createContext<AiKitNesting | null>(null);

const COMPONENT_TOKEN_RESET_CSS = buildAiKitComponentTokenResetCss();

export function useOptionalAiKitTheme(): AiKitThemeContextValue | null {
  return useContext(AiKitThemeContext);
}

function useAiKitThemeContext(hook: string): AiKitThemeContextValue {
  const context = useContext(AiKitThemeContext);
  if (!context) {
    throw new Error(`${hook} must be used inside AiKitProvider`);
  }
  return context;
}

/** Reads and changes the settings of the nearest `AiKitProvider`; `aiKit` is `theme.other.aiKit` resolved from `useMantineTheme()` */
export function useAiKitTheme(): AiKitThemeContextValue & { aiKit: AiKitThemeOther } {
  const context = useAiKitThemeContext('useAiKitTheme');
  const theme = useMantineTheme();
  return { ...context, aiKit: getAiKitOther(theme) };
}

/** Reads and changes what the nearest `AiKitProvider` stores, ignoring any running preview */
export function useAiKitThemeSetting(): AiKitThemeSettingValue {
  const { setting, defaults, setSetting, reset, resolvedColorScheme } =
    useAiKitThemeContext('useAiKitThemeSetting');
  return { setting, defaults, setSetting, reset, resolvedColorScheme };
}

/** Shows settings live in the nearest `AiKitProvider` before they are stored, with `savePreview` and `cancelPreview` */
export function useAiKitThemePreview(): AiKitThemePreviewValue {
  const { preview, setPreview, savePreview, cancelPreview } =
    useAiKitThemeContext('useAiKitThemePreview');
  return { preview, setPreview, savePreview, cancelPreview };
}

function withoutUndefined(settings: AiKitThemeSettings): AiKitThemeSettings {
  return Object.fromEntries(
    Object.entries(settings).filter(([, value]) => value !== undefined),
  ) as AiKitThemeSettings;
}

function applyPatch(base: AiKitThemeSettings, patch: AiKitThemeSettings): AiKitThemeSettings {
  return withoutUndefined({ ...base, ...patch });
}

const subscribeToNothing = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const EMPTY_VARIABLES: AiKitCssVariables = { variables: {}, light: {}, dark: {} };

function layerVariables(...layers: AiKitCssVariables[]): AiKitCssVariables {
  return {
    variables: Object.assign({}, ...layers.map((layer) => layer.variables)),
    light: Object.assign({}, ...layers.map((layer) => layer.light)),
    dark: Object.assign({}, ...layers.map((layer) => layer.dark)),
  };
}

/**
 * Applies the kit theme to its subtree only (except `colorScheme`, which is app wide): stock Mantine components inside take the kit's
 * visual language while the host's own components outside keep the host theme.
 * Settings are written to standard theme fields (`primaryColor`, `defaultRadius`) and
 * `theme.other.aiKit`; the CSS variables Mantine writes only at the document root are
 * re-declared on the subtree and on its portals.
 * A provider nested in another one starts from the host theme and the default tokens again: it
 * inherits the `accent`, `radius`, `density`, `look` and `looks` it does not set, and nothing else.
 */
export function AiKitProvider(props: AiKitProviderProps) {
  const parent = useContext(AiKitNestingContext);
  if (!parent) {
    return <AiKitProviderRoot {...props} parent={null} />;
  }
  return (
    <Box className={`${classes.tokens} ${parent.hostScope} ${AI_KIT_RESET_CLASS}`}>
      <style href={AI_KIT_RESET_CLASS} precedence="ae-kit">
        {COMPONENT_TOKEN_RESET_CSS}
      </style>
      <MantineThemeProvider inherit={false} theme={parent.hostTheme}>
        <AiKitProviderRoot {...props} parent={parent} />
      </MantineThemeProvider>
    </Box>
  );
}

function AiKitProviderRoot({
  accent,
  radius,
  density,
  look,
  colorScheme,
  theme,
  tokens,
  looks,
  persistKey,
  children,
  parent,
}: AiKitProviderProps & { parent: AiKitNesting | null }) {
  const defaults = useMemo(
    () => withoutUndefined({ accent, radius, density, look, colorScheme }),
    [accent, radius, density, look, colorScheme],
  );
  // The server has no storage: while hydrating, the first client render must not read it either,
  // or a stored look, accent or radius makes the markup differ from the server HTML.
  const hydrated = useSyncExternalStore(subscribeToNothing, clientSnapshot, serverSnapshot);
  const storageKey = hydrated ? persistKey : undefined;
  const [changes, setChanges] = useState(() => readAiKitSettings(storageKey));
  const [loadedKey, setLoadedKey] = useState(storageKey);
  if (loadedKey !== storageKey) {
    setLoadedKey(storageKey);
    setChanges(readAiKitSettings(storageKey));
  }

  const [preview, setPreview] = useState<AiKitThemeSettings | null>(null);

  const setSettings = useCallback(
    (patch: AiKitThemeSettings) =>
      setChanges((previous) => {
        const next = applyPatch(previous, patch);
        writeAiKitSettings(persistKey, next);
        return next;
      }),
    [persistKey],
  );

  const reset = useCallback(() => {
    writeAiKitSettings(persistKey, {});
    setPreview(null);
    setChanges({});
  }, [persistKey]);

  const inherited = parent?.settings;
  const setting = useMemo(
    () => ({ ...inherited, ...defaults, ...changes }),
    [inherited, defaults, changes],
  );
  const settings = useMemo(
    () => (preview ? applyPatch(setting, preview) : setting),
    [setting, preview],
  );

  const previewRef = useRef(preview);
  previewRef.current = preview;

  const savePreview = useCallback(() => {
    if (previewRef.current) {
      setSettings(previewRef.current);
    }
    setPreview(null);
  }, [setSettings]);

  const cancelPreview = useCallback(() => setPreview(null), []);

  const hostTheme = useMantineTheme();
  const { colorScheme: activeScheme, setColorScheme } = useMantineColorScheme();
  const computedScheme = useComputedColorScheme('light');
  const activeSchemeRef = useRef(activeScheme);
  activeSchemeRef.current = activeScheme;
  const hostSchemeRef = useRef(activeScheme);

  useEffect(() => {
    const next = settings.colorScheme ?? hostSchemeRef.current;
    if (next !== activeSchemeRef.current) {
      setColorScheme(next);
    }
  }, [settings.colorScheme]);

  const resolvedColorScheme: AiKitResolvedColorScheme =
    setting.colorScheme && setting.colorScheme !== 'auto' ? setting.colorScheme : computedScheme;

  const scope = `ae-kit-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const { key: looksKey, issues: unreadableLooks } = serializeLooks(looks);
  const parsedLooks = useMemo(() => parseAiKitLooks(JSON.parse(looksKey)), [looksKey]);
  useEffect(() => {
    const issues = [unreadableLooks, ...parsedLooks.issues].filter(Boolean);
    if (process.env.NODE_ENV !== 'production' && issues.length) {
      console.error(`AiKitProvider looks:\n${issues.join('\n')}`);
    }
  }, [parsedLooks, unreadableLooks]);
  const parentLooks = parent?.looks;
  const knownLooks = useMemo(
    () => [...parsedLooks.looks, ...(parentLooks ?? [])],
    [parsedLooks, parentLooks],
  );
  const customLook = useMemo(
    () =>
      (AI_KIT_LOOKS as readonly unknown[]).includes(settings.look)
        ? undefined
        : knownLooks.find((item) => item.name === settings.look),
    [knownLooks, settings.look],
  );
  const modern = (customLook ? customLook.extends : settings.look) === 'modern';
  const lookClass = modern ? ` ${AI_KIT_LOOK_MODERN_CLASS}` : '';
  const rootLookClass = modern ? lookClass : ` ${AI_KIT_LOOK_DEFAULT_CLASS}`;

  const parentRuns = parent?.lookRuns ?? 0;
  const parentModern = parentRuns % 2 === 1;
  const lookRuns = parentRuns === 0 ? Number(modern) : parentRuns + Number(modern !== parentModern);
  const unreachable = modern && lookRuns > MAX_LOOK_RUNS;
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && unreachable) {
      console.warn(
        'AiKitProvider: looks alternate modern, default, modern, default, modern across nested ' +
          'providers. Tokens of the innermost provider are correct, but the Modern rules that are ' +
          'not tokens stop after four alternating levels: its inputs, pills, choice cards, focus ' +
          'ring, tool group rows, shimmer labels and diff number fonts keep the default look.',
      );
    }
  }, [unreachable]);

  const lookOverride = useMemo(() => {
    const lookTheme = customLook ? getAiKitLookTheme(customLook) : {};
    const lookAccent = lookTheme.primaryColor ? undefined : customLook?.accent;
    const lookSettings = customLook
      ? {
          ...withoutUndefined({
            accent: lookAccent,
            radius: customLook.radius,
            density: customLook.density,
          }),
          ...settings,
        }
      : settings;
    if (settings.accent) {
      delete lookTheme.primaryColor;
      delete lookTheme.primaryShade;
    }
    return mergeThemeOverrides(getAiKitSettingsTheme(lookSettings), lookTheme, theme ?? {});
  }, [settings, theme, customLook]);

  const { css, scales } = useMemo(() => {
    const kitTheme = mergeMantineTheme(hostTheme, createAiKitTheme(lookOverride));
    const buttonFill =
      modern || lookOverride.primaryShade !== undefined
        ? EMPTY_VARIABLES
        : { variables: {}, ...getAiKitReadableButtonFill(kitTheme) };
    const variables = layerVariables(
      getAiKitCssVariables(hostTheme, kitTheme),
      buttonFill,
      customLook ? getAiKitLookCssVariables(customLook) : EMPTY_VARIABLES,
      getAiKitLookCssVariables({ name: 'tokens', tokens: { variables: tokens } }),
    );
    return {
      scales: changesMantineScales(variables),
      css:
        buildAiKitScopedCss(scope, variables) +
        buildAiKitScopedCss(
          `${scope}-host.${scope}-host`,
          getAiKitHostCssVariables(hostTheme, variables, { modern }),
        ),
    };
  }, [hostTheme, lookOverride, scope, tokens, customLook, modern]);
  const scalesClass = scales ? ` ${AI_KIT_SCALES_CLASS}` : '';

  const kitOverride = useMemo(
    () =>
      createAiKitTheme(
        mergeThemeOverrides(lookOverride, {
          components: {
            Portal: {
              defaultProps: {
                className: `${scope} ${AI_KIT_SCOPE_CLASS}${lookClass}${scalesClass}`,
                reuseTargetNode: false,
              },
            },
          },
        }),
      ),
    [lookOverride, scope, lookClass, scalesClass],
  );

  // Mantine Portal reads its className once, when the node is created: a modal mounted before
  // the look changed kept the old look.
  useEffect(() => {
    document.querySelectorAll(`[data-portal].${scope}`).forEach((node) => {
      node.classList.toggle(AI_KIT_LOOK_MODERN_CLASS, modern);
      node.classList.toggle(AI_KIT_SCALES_CLASS, scales);
    });
  }, [scope, modern, scales]);

  const nesting = useMemo<AiKitNesting>(() => {
    const { colorScheme: _appWide, ...inheritable } = settings;
    return {
      settings: inheritable,
      looks: knownLooks,
      hostTheme,
      hostScope: `${scope}-host`,
      lookRuns,
    };
  }, [settings, knownLooks, hostTheme, scope, lookRuns]);

  const contextValue = useMemo(
    () => ({
      settings,
      setting,
      defaults,
      setSettings,
      setSetting: setSettings,
      reset,
      resolvedColorScheme,
      preview,
      setPreview,
      savePreview,
      cancelPreview,
      hostTheme,
      hostScope: `${scope}-host`,
    }),
    [
      settings,
      setting,
      defaults,
      setSettings,
      reset,
      resolvedColorScheme,
      preview,
      savePreview,
      cancelPreview,
      hostTheme,
      scope,
    ],
  );

  return (
    <AiKitThemeContext.Provider value={contextValue}>
      <AiKitNestingContext.Provider value={nesting}>
        <Box
          className={`${classes.tokens} ${scope} ${AI_KIT_SCOPE_CLASS}${rootLookClass}${scalesClass}`}
          data-ae-look={customLook?.name ?? (modern ? 'modern' : 'default')}
        >
          <style data-ae-theme="">{css}</style>
          <MantineThemeProvider theme={kitOverride}>{children}</MantineThemeProvider>
        </Box>
      </AiKitNestingContext.Provider>
    </AiKitThemeContext.Provider>
  );
}

/**
 * Renders host UI inside a kit subtree with the host theme: stock components inside keep the
 * host look, for example a host toolbar placed between kit panels.
 */
export function AiKitHostScope({ children }: { children?: React.ReactNode }) {
  const context = useContext(AiKitThemeContext);
  if (!context) {
    return <>{children}</>;
  }
  return (
    <Box className={`${classes.tokens} ${context.hostScope}`}>
      <MantineThemeProvider inherit={false} theme={context.hostTheme}>
        {children}
      </MantineThemeProvider>
    </Box>
  );
}
