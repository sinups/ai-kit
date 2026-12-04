import React, { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import type { renderToString as RenderToString } from 'react-dom/server';
import { Button, MantineProvider, Portal, useMantineTheme } from '@mantine/core';
import { render, screen } from '@mantine-tests/core';
import { render as renderWithProvider } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  AiKitHostScope,
  AiKitProvider,
  useAiKitTheme,
  useAiKitThemePreview,
  useAiKitThemeSetting,
} from './AiKitProvider';
import { AE_COMPONENT_TOKENS } from './component-tokens';
import { AI_KIT_SCOPE_CLASS, mergeAiKitTheme } from './create-ai-kit-theme';

// The default entry resolves to the browser build under jsdom, and that one needs MessageChannel.
const { renderToString } = jest.requireActual('react-dom/server.node') as {
  renderToString: typeof RenderToString;
};

const READABLE_HOST = { primaryShade: { light: 8, dark: 8 } } as const;

function Probe() {
  const { settings, setSettings, reset } = useAiKitTheme();
  return (
    <>
      <span data-testid="settings">{JSON.stringify(settings)}</span>
      <button type="button" onClick={() => setSettings({ radius: 'round' })}>
        round
      </button>
      <button type="button" onClick={reset}>
        reset
      </button>
    </>
  );
}

function PreviewProbe() {
  const { setting, resolvedColorScheme } = useAiKitThemeSetting();
  const { settings } = useAiKitTheme();
  const { preview, setPreview, savePreview, cancelPreview } = useAiKitThemePreview();
  return (
    <>
      <span data-testid="setting">{JSON.stringify(setting)}</span>
      <span data-testid="shown">{JSON.stringify(settings)}</span>
      <span data-testid="preview">{JSON.stringify(preview)}</span>
      <span data-testid="scheme">{resolvedColorScheme}</span>
      <button type="button" onClick={() => setPreview({ radius: 'round' })}>
        preview round
      </button>
      <button type="button" onClick={savePreview}>
        save
      </button>
      <button type="button" onClick={cancelPreview}>
        cancel
      </button>
    </>
  );
}

function mockSystemScheme(scheme: 'light' | 'dark') {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: query.includes('dark') && scheme === 'dark',
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe('theme/AiKitProvider', () => {
  const matchMedia = window.matchMedia;
  afterEach(() => {
    window.localStorage.clear();
    window.matchMedia = matchMedia;
  });

  it('themes stock components inside its subtree only', () => {
    render(
      <>
        <Button>Host</Button>
        <AiKitProvider>
          <Button>Kit</Button>
          <Button className="own">Own</Button>
          <Button data-ai-kit-unstyled>Opted out</Button>
        </AiKitProvider>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Kit' })).toHaveClass('button');
    expect(screen.getByRole('button', { name: 'Host' })).not.toHaveClass('button');
    expect(screen.getByRole('button', { name: 'Own' })).toHaveClass('button', 'own');
    expect(screen.getByRole('button', { name: 'Opted out' })).not.toHaveClass('button');
  });

  it('renders host UI inside the kit with the host theme', () => {
    const { container } = render(
      <AiKitProvider>
        <AiKitHostScope>
          <Button>Host inside</Button>
        </AiKitHostScope>
      </AiKitProvider>,
    );
    expect(screen.getByRole('button', { name: 'Host inside' })).not.toHaveClass('button');
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).toMatch(/-host\{[^}]*--mantine-font-weight-medium:600;/);
  });

  it('keeps kit tokens and primary color untouched for default settings', () => {
    const { container } = render(
      <MantineProvider theme={READABLE_HOST}>
        <AiKitProvider radius="default" density="default">
          <span>content</span>
        </AiKitProvider>
      </MantineProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).toContain('--mantine-font-weight-medium:500;');
    expect(css).not.toMatch(/--ae-[a-z-]+:/);
    expect(css).not.toContain('--mantine-primary-color-filled');
  });

  it('gives a filled primary Button a darker shade when white text on the host shade is under 4.5:1', () => {
    const { container } = render(
      <AiKitProvider>
        <Button>Save</Button>
      </AiKitProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).toMatch(
      /\[data-mantine-color-scheme='light'\] \.[\w-]+\{[^}]*--ae-button-fill:var\(--mantine-color-blue-8\);[^}]*--ae-button-fill-hover:var\(--mantine-color-blue-9\);/
    );
    expect(css).not.toMatch(/--mantine-color-[a-z]+-filled:/);
    expect(css).not.toContain('--mantine-primary-color-filled:');
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('style')).toContain(
      '--button-bg: var(--ae-button-fill, var(--mantine-primary-color-filled))'
    );
  });

  it('leaves the fill of other colors and variants and of the Modern look alone', () => {
    const { container } = render(
      <AiKitProvider look="modern">
        <Button color="green">Green</Button>
        <Button variant="light">Light</Button>
      </AiKitProvider>
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).not.toContain('--ae-button-fill');
    for (const name of ['Green', 'Light']) {
      expect(screen.getByRole('button', { name }).getAttribute('style') ?? '').not.toContain(
        '--ae-button-fill'
      );
    }
  });

  it('keeps a primaryShade given through the theme prop', () => {
    const { container } = render(
      <AiKitProvider theme={{ primaryShade: { light: 6, dark: 8 } }}>
        <span>content</span>
      </AiKitProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).not.toContain('--ae-button-fill');
  });

  it('gives palette text colors the nearest shade that reads on their own tint in each scheme', () => {
    const { container } = render(
      <MantineProvider theme={READABLE_HOST}>
        <AiKitProvider>
          <span>content</span>
        </AiKitProvider>
      </MantineProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    const light = css.slice(css.indexOf("[data-mantine-color-scheme='light']"));
    const dark = css.slice(css.indexOf("[data-mantine-color-scheme='dark']"));
    expect(light).toMatch(/--mantine-color-blue-text:rgb\(23, 95, 162\);/);
    expect(light).toMatch(/--mantine-color-green-text:rgb\(/);
    expect(dark).toMatch(/--mantine-color-violet-text:rgb\(/);
  });

  it('keeps gray text muted: the lightest gray that reads, not the darkest shade', () => {
    const { container } = render(
      <AiKitProvider>
        <span>content</span>
      </AiKitProvider>
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).toContain('--mantine-color-gray-text:rgb(88, 96, 103);');
  });

  it('writes accent, radius and token overrides to the scoped stylesheet', () => {
    const { container } = render(
      <AiKitProvider accent="violet" radius="round" tokens={{ 'tool-bg': 'red' }}>
        <span>content</span>
      </AiKitProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).toContain('--mantine-primary-color-filled:var(--mantine-color-violet-filled);');
    expect(css).toContain('--ae-control-radius:calc(0.375rem * var(--mantine-scale));');
    expect(css).toContain('--ae-tool-bg:red;');
    const scope = css.slice(1, css.indexOf('{'));
    expect(container.querySelector(`.${scope}`)).not.toBeNull();
  });

  it('changes, persists and resets settings through useAiKitTheme', async () => {
    render(
      <AiKitProvider density="compact" persistKey="kit-theme">
        <Probe />
      </AiKitProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'round' }));
    expect(screen.getByTestId('settings')).toHaveTextContent(
      '{"density":"compact","radius":"round"}',
    );
    expect(window.localStorage.getItem('kit-theme')).toBe('{"radius":"round"}');

    await userEvent.click(screen.getByRole('button', { name: 'reset' }));
    expect(screen.getByTestId('settings')).toHaveTextContent('{"density":"compact"}');
    expect(window.localStorage.getItem('kit-theme')).toBeNull();
  });

  it('follows the system scheme while the setting is auto', () => {
    mockSystemScheme('dark');
    render(
      <AiKitProvider colorScheme="auto">
        <PreviewProbe />
      </AiKitProvider>,
    );
    expect(screen.getByTestId('setting')).toHaveTextContent('{"colorScheme":"auto"}');
    expect(screen.getByTestId('scheme')).toHaveTextContent('dark');
  });

  it('resolves an explicit scheme without asking the system', () => {
    mockSystemScheme('dark');
    render(
      <AiKitProvider colorScheme="light">
        <PreviewProbe />
      </AiKitProvider>,
    );
    expect(screen.getByTestId('scheme')).toHaveTextContent('light');
  });

  it('shows a preview without storing it and restores it on cancel', async () => {
    render(
      <AiKitProvider density="compact" persistKey="kit-theme">
        <PreviewProbe />
      </AiKitProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'preview round' }));
    expect(screen.getByTestId('shown')).toHaveTextContent('{"density":"compact","radius":"round"}');
    expect(screen.getByTestId('setting')).toHaveTextContent('{"density":"compact"}');
    expect(window.localStorage.getItem('kit-theme')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'cancel' }));
    expect(screen.getByTestId('shown')).toHaveTextContent('{"density":"compact"}');
    expect(screen.getByTestId('preview')).toHaveTextContent('null');
  });

  it('stores the preview on save', async () => {
    render(
      <AiKitProvider persistKey="kit-theme">
        <PreviewProbe />
      </AiKitProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'preview round' }));
    await userEvent.click(screen.getByRole('button', { name: 'save' }));
    expect(screen.getByTestId('setting')).toHaveTextContent('{"radius":"round"}');
    expect(screen.getByTestId('preview')).toHaveTextContent('null');
    expect(window.localStorage.getItem('kit-theme')).toBe('{"radius":"round"}');
  });

  it('restores persisted settings', () => {
    window.localStorage.setItem('kit-theme', '{"accent":"violet"}');
    render(
      <AiKitProvider persistKey="kit-theme">
        <Probe />
      </AiKitProvider>,
    );
    expect(screen.getByTestId('settings')).toHaveTextContent('{"accent":"violet"}');
  });

  it('applies persisted settings on the first render', () => {
    window.localStorage.setItem('kit-theme', '{"radius":"round"}');
    const renders: string[] = [];
    function Recorder() {
      renders.push(JSON.stringify(useAiKitTheme().settings));
      return null;
    }
    render(
      <AiKitProvider persistKey="kit-theme">
        <Recorder />
      </AiKitProvider>,
    );
    expect(renders[0]).toBe('{"radius":"round"}');
  });

  it('hydrates server markup before applying persisted settings', async () => {
    const renders: string[] = [];
    function Recorder() {
      renders.push(JSON.stringify(useAiKitTheme().settings));
      return null;
    }
    const tree = (
      <MantineProvider>
        <AiKitProvider persistKey="kit-theme">
          <Recorder />
          <Button>Kit</Button>
        </AiKitProvider>
      </MantineProvider>
    );
    const html = renderToString(tree);
    expect(html).toContain('data-ae-look="default"');
    expect(renders).toEqual(['{}']);

    window.localStorage.setItem(
      'kit-theme',
      '{"look":"modern","accent":"violet","radius":"round"}',
    );
    renders.length = 0;
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    const recoverable: unknown[] = [];
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, tree, {
        onRecoverableError: (error) => recoverable.push(error),
      });
    });

    expect(recoverable).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();
    expect(renders[0]).toBe('{}');
    expect(JSON.parse(renders[renders.length - 1])).toEqual({
      look: 'modern',
      accent: 'violet',
      radius: 'round',
    });
    const kit = container.querySelector('[data-ae-look]');
    expect(kit).toHaveAttribute('data-ae-look', 'modern');
    expect(kit).toHaveClass('ae-look-modern');
    expect(container.querySelector('style[data-ae-theme]')?.textContent).toContain(
      '--mantine-primary-color-filled:var(--mantine-color-violet-filled);',
    );

    await act(async () => root?.unmount());
    container.remove();
    consoleError.mockRestore();
  });

  it('gives host UI the host primary inside the modern look for both schemes', () => {
    const { container } = render(
      <AiKitProvider look="modern">
        <AiKitHostScope>
          <Button>Host inside</Button>
        </AiKitHostScope>
      </AiKitProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    const host = screen.getByRole('button', { name: 'Host inside' }).closest('[class*="-host"]');
    const hostClass = [...(host?.classList ?? [])].find((name) => name.endsWith('-host'));
    expect(hostClass).toBeDefined();
    const selector = `.${hostClass}.${hostClass}`;
    for (const scheme of ['light', 'dark']) {
      const start = css.indexOf(`[data-mantine-color-scheme='${scheme}'] ${selector}{`);
      expect(start).toBeGreaterThan(-1);
      const block = css.slice(start, css.indexOf('}', start));
      expect(block).toContain('--mantine-primary-color-filled:var(--mantine-color-blue-filled);');
      expect(block).toContain(
        '--mantine-primary-color-filled-hover:var(--mantine-color-blue-filled-hover);',
      );
      expect(block).toContain('--mantine-primary-color-contrast:var(--mantine-color-white);');
      expect(block).toContain('--ae-primary:var(--mantine-primary-color-filled);');
      expect(block).toContain('--ae-send-button-bg:var(--ae-primary);');
    }
  });

  it('restores the host primary for a custom look that extends modern', () => {
    const { container } = render(
      <AiKitProvider look="ink" looks={[{ name: 'ink', extends: 'modern' }]}>
        <span>content</span>
      </AiKitProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).toMatch(
      /\[data-mantine-color-scheme='dark'\] \.[\w-]+-host\.[\w-]+-host\{[^}]*--mantine-primary-color-filled:var\(--mantine-color-blue-filled\);/,
    );
  });

  it('does not restore the primary for host UI in the default look', () => {
    const { container } = render(
      <MantineProvider theme={READABLE_HOST}>
        <AiKitProvider>
          <span>content</span>
        </AiKitProvider>
      </MantineProvider>,
    );
    const css = container.querySelector('style[data-ae-theme]')?.textContent ?? '';
    expect(css).not.toContain('--mantine-primary-color-filled');
  });

  describe('nested providers', () => {
    let warn: jest.SpyInstance;
    beforeEach(() => {
      warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    });
    afterEach(() => warn.mockRestore());

    const kitRoot = (testId: string) =>
      screen.getByTestId(testId).closest('[data-ae-look]') as HTMLElement;
    const kitCss = (testId: string) =>
      kitRoot(testId).querySelector(':scope > style[data-ae-theme]')?.textContent ?? '';
    const scopeOf = (testId: string) =>
      [...kitRoot(testId).classList].find((name) => name.startsWith('ae-kit-')) as string;

    function Inherited({ id }: { id: string }) {
      const { settings, hostTheme } = useAiKitTheme();
      const theme = useMantineTheme();
      return (
        <span
          data-testid={id}
          data-settings={JSON.stringify(settings)}
          data-font={theme.fontFamily}
          data-primary={theme.primaryColor}
          data-host-font={hostTheme.fontFamily}
        />
      );
    }

    it('wraps a nested provider in the host scope of its parent and the token reset', () => {
      render(
        <AiKitProvider look="modern">
          <span data-testid="outer" />
          <AiKitProvider look="default">
            <span data-testid="inner" />
          </AiKitProvider>
        </AiKitProvider>,
      );
      const wrapper = kitRoot('inner').parentElement as HTMLElement;
      expect(wrapper).toHaveClass('ae-kit-reset', `${scopeOf('outer')}-host`);
      expect(wrapper.parentElement).toBe(kitRoot('outer'));
      expect(kitRoot('outer').parentElement).not.toHaveClass('ae-kit-reset');
      expect(warn).not.toHaveBeenCalled();
    });

    it('gives an inner Default in an outer Modern the default look and the host primary', () => {
      render(
        <MantineProvider theme={READABLE_HOST}>
          <AiKitProvider look="modern">
            <span data-testid="outer" />
            <AiKitProvider look="default">
              <span data-testid="inner" />
              <Portal>
                <span>Inner portal</span>
              </Portal>
            </AiKitProvider>
          </AiKitProvider>
        </MantineProvider>,
      );
      expect(kitRoot('inner')).toHaveAttribute('data-ae-look', 'default');
      expect(kitRoot('inner')).toHaveClass('ae-look-default');
      expect(kitRoot('inner')).not.toHaveClass('ae-look-modern');
      expect(screen.getByText('Inner portal').closest('[data-portal]')).not.toHaveClass(
        'ae-look-modern',
      );
      const host = `.${scopeOf('outer')}-host.${scopeOf('outer')}-host`;
      for (const scheme of ['light', 'dark']) {
        const start = kitCss('outer').indexOf(`[data-mantine-color-scheme='${scheme}'] ${host}{`);
        expect(start).toBeGreaterThan(-1);
        const restored = kitCss('outer').slice(start, kitCss('outer').indexOf('}', start));
        expect(restored).toContain(
          '--mantine-primary-color-filled:var(--mantine-color-blue-filled);',
        );
        expect(restored).toContain('--mantine-color-body:');
      }
      expect(kitCss('inner')).not.toContain('--mantine-primary-color-filled');
    });

    it('gives an inner Modern in an outer Default the modern look', () => {
      render(
        <AiKitProvider>
          <span data-testid="outer" />
          <AiKitProvider look="modern">
            <span data-testid="inner" />
            <Portal>
              <span>Inner portal</span>
            </Portal>
          </AiKitProvider>
        </AiKitProvider>,
      );
      expect(kitRoot('outer')).toHaveClass('ae-look-default');
      expect(kitRoot('inner')).toHaveClass('ae-look-modern');
      expect(kitRoot('inner')).not.toHaveClass('ae-look-default');
      expect(kitRoot('inner').parentElement).toHaveClass('ae-kit-reset');
      expect(screen.getByText('Inner portal').closest('[data-portal]')).toHaveClass(
        'ae-look-modern',
      );
      expect(warn).not.toHaveBeenCalled();
    });

    it('applies an inner custom look in an outer Modern from its own tokens', () => {
      const paper = {
        name: 'paper',
        tokens: { light: { 'tool-bg': 'ivory' }, dark: { 'tool-bg': 'black' } },
      };
      render(
        <AiKitProvider look="modern">
          <AiKitProvider look="paper" looks={[paper]}>
            <span data-testid="inner" />
          </AiKitProvider>
        </AiKitProvider>,
      );
      const scope = scopeOf('inner');
      expect(kitRoot('inner')).toHaveAttribute('data-ae-look', 'paper');
      expect(kitRoot('inner')).toHaveClass('ae-look-default');
      expect(kitCss('inner')).toMatch(
        new RegExp(`\\[data-mantine-color-scheme='light'\\] \\.${scope}\\{[^}]*--ae-tool-bg:ivory;`),
      );
      expect(kitCss('inner')).toMatch(
        new RegExp(`\\[data-mantine-color-scheme='dark'\\] \\.${scope}\\{[^}]*--ae-tool-bg:black;`),
      );
    });

    it('writes the tokens prop of the inner provider on the inner scope only', () => {
      render(
        <AiKitProvider look="modern" tokens={{ 'tool-bg': 'red' }}>
          <span data-testid="outer" />
          <AiKitProvider look="default" tokens={{ 'tool-border': 'blue' }}>
            <span data-testid="inner" />
          </AiKitProvider>
        </AiKitProvider>,
      );
      expect(kitCss('outer')).toContain(`.${scopeOf('outer')}{`);
      expect(kitCss('outer')).toContain('--ae-tool-bg:red;');
      expect(kitCss('outer')).not.toContain('--ae-tool-border:blue;');
      expect(kitCss('inner')).toContain('--ae-tool-border:blue;');
      expect(kitCss('inner')).not.toContain('--ae-tool-bg:red;');
      expect(kitRoot('inner').parentElement).toHaveClass('ae-kit-reset');
    });

    it('renders AiKitHostScope inside the inner provider with the host theme', () => {
      const host = { fontFamily: 'Host Sans' };
      renderWithProvider(
        <MantineProvider theme={host}>
          <AiKitProvider look="modern" accent="violet" theme={{ fontFamily: 'Outer Sans' }}>
            <AiKitProvider look="default">
              <span data-testid="inner" />
              <AiKitHostScope>
                <Button>Host inside</Button>
                <Inherited id="host-probe" />
              </AiKitHostScope>
            </AiKitProvider>
          </AiKitProvider>
        </MantineProvider>,
      );
      const button = screen.getByRole('button', { name: 'Host inside' });
      expect(button).not.toHaveClass('button');
      expect(button.closest('[class*="-host"]')).toHaveClass(`${scopeOf('inner')}-host`);
      expect(screen.getByTestId('host-probe')).toHaveAttribute('data-font', 'Host Sans');
      expect(screen.getByTestId('host-probe')).toHaveAttribute('data-primary', 'blue');
      expect(kitCss('inner')).toContain(`.${scopeOf('inner')}-host.${scopeOf('inner')}-host{`);
    });

    it('starts the inner theme from the host and inherits only the settings it does not set', () => {
      const paper = { name: 'paper', extends: 'modern' as const };
      renderWithProvider(
        <MantineProvider theme={{ fontFamily: 'Host Sans' }}>
          <AiKitProvider
            look="paper"
            looks={[paper]}
            accent="violet"
            radius="round"
            colorScheme="light"
            theme={{ fontFamily: 'Outer Sans' }}
          >
            <Inherited id="outer" />
            <AiKitProvider radius="sharp">
              <Inherited id="inner" />
            </AiKitProvider>
          </AiKitProvider>
        </MantineProvider>,
      );
      expect(screen.getByTestId('outer')).toHaveAttribute('data-font', 'Outer Sans');
      const inner = screen.getByTestId('inner');
      expect(inner).toHaveAttribute('data-font', 'Host Sans');
      expect(inner).toHaveAttribute('data-host-font', 'Host Sans');
      expect(inner).toHaveAttribute('data-primary', 'violet');
      expect(JSON.parse(inner.getAttribute('data-settings') ?? '')).toEqual({
        look: 'paper',
        accent: 'violet',
        radius: 'sharp',
      });
      expect(kitRoot('inner')).toHaveAttribute('data-ae-look', 'paper');
      expect(kitRoot('inner')).toHaveClass('ae-look-modern');
      expect(kitCss('inner')).toContain(
        '--mantine-primary-color-filled:var(--mantine-color-violet-filled);',
      );
    });

    it('unsets every component token on the wrapper once, below any look', () => {
      render(
        <AiKitProvider look="modern">
          <AiKitProvider look="default">
            <span>first</span>
          </AiKitProvider>
          <AiKitProvider look="default">
            <span>second</span>
          </AiKitProvider>
        </AiKitProvider>,
      );
      const resets = [...document.querySelectorAll('style')].filter((style) =>
        style.textContent?.startsWith(':where(.ae-kit-reset){'),
      );
      expect(resets).toHaveLength(1);
      for (const name of Object.keys(AE_COMPONENT_TOKENS)) {
        expect(resets[0].textContent).toContain(`--ae-${name}:initial;`);
      }
    });

    const alternating = (levels: number): React.ReactElement =>
      Array.from({ length: levels }).reduceRight<React.ReactElement>(
        (children, _, index) => (
          <AiKitProvider look={index % 2 === 0 ? 'modern' : 'default'}>{children}</AiKitProvider>
        ),
        <span>content</span>,
      );

    it('stays silent while the boundary guard still reaches the innermost look', () => {
      render(alternating(3));
      render(alternating(4));
      render(
        <AiKitProvider look="default">
          <AiKitProvider look="default">{alternating(4)}</AiKitProvider>
        </AiKitProvider>,
      );
      expect(warn).not.toHaveBeenCalled();
    });

    it('warns in development from the fifth alternating level and names what stays default', () => {
      render(alternating(5));
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('modern, default, modern, default, modern');
      expect(warn.mock.calls[0][0]).toContain('inputs, pills, choice cards');
    });

    it('stays silent for five alternating levels in production', () => {
      const env = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      try {
        render(alternating(5));
      } finally {
        process.env.NODE_ENV = env;
      }
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe('looks that are not plain data', () => {
    let error: jest.SpyInstance;
    beforeEach(() => {
      error = jest.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => error.mockRestore());

    const cyclic: Record<string, unknown> = { name: 'loop' };
    cyclic.self = cyclic;
    const big = { name: 'big', theme: { other: { count: BigInt(1) } } };
    const paper = {
      name: 'paper',
      tokens: { light: { 'tool-bg': 'ivory' }, dark: { 'tool-bg': 'black' } },
    };

    it('drops a look that cannot be serialized and keeps the others', () => {
      const { container } = render(
        <AiKitProvider look="paper" looks={[cyclic, big, paper] as never}>
          <span>content</span>
        </AiKitProvider>,
      );
      expect(container.querySelector('[data-ae-look]')).toHaveAttribute('data-ae-look', 'paper');
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0][0]).toContain('looks[0]: the look is not plain JSON data');
      expect(error.mock.calls[0][0]).toContain('looks[1]: the look is not plain JSON data');
    });

    it('renders the built-in look when the selected look cannot be serialized', () => {
      const { container } = render(
        <AiKitProvider look="loop" looks={[cyclic] as never}>
          <span>content</span>
        </AiKitProvider>,
      );
      expect(screen.getByText('content')).toBeInTheDocument();
      expect(container.querySelector('[data-ae-look]')).toHaveAttribute('data-ae-look', 'default');
    });
  });

  describe('tokens derived from Mantine scales', () => {
    const type = {
      name: 'type',
      theme: { fontSizes: { sm: '24px' }, fontFamilyMonospace: 'monospace' },
    };

    it('are declared again on the scope and its portals when a look changes fonts', () => {
      const { container } = render(
        <AiKitProvider look="type" looks={[type]}>
          <Portal>
            <span>In portal</span>
          </Portal>
        </AiKitProvider>,
      );
      const root = container.querySelector('[data-ae-look]');
      const css = root?.querySelector('style[data-ae-theme]')?.textContent ?? '';
      expect(root).toHaveAttribute('data-ae-look', 'type');
      expect(css).toContain('--mantine-font-size-sm:24px;');
      expect(css).toContain('--mantine-font-family-monospace:monospace;');
      expect(root).toHaveClass('ae-kit-scales');
      expect(screen.getByText('In portal').closest('[data-portal]')).toHaveClass('ae-kit-scales');
    });

    it('follow the theme prop and a later change of the look on an open portal', () => {
      const tree = (look: string) => (
        <MantineProvider>
          <AiKitProvider look={look} looks={[type]}>
            <Portal>
              <span>In portal</span>
            </Portal>
          </AiKitProvider>
        </MantineProvider>
      );
      const { rerender } = renderWithProvider(tree('default'));
      const portal = screen.getByText('In portal').closest('[data-portal]');
      expect(portal).not.toHaveClass('ae-kit-scales');
      rerender(tree('type'));
      expect(portal).toHaveClass('ae-kit-scales');
      rerender(tree('default'));
      expect(portal).not.toHaveClass('ae-kit-scales');

      const { container } = render(
        <AiKitProvider theme={{ radius: { lg: '2rem' } }}>
          <span>content</span>
        </AiKitProvider>,
      );
      expect(container.querySelector('[data-ae-look]')).toHaveClass('ae-kit-scales');
    });

    it('stay untouched for settings that change no scale', () => {
      const { container } = render(
        <AiKitProvider look="modern" accent="violet" radius="round" density="compact">
          <span>content</span>
        </AiKitProvider>,
      );
      expect(container.querySelector('[data-ae-look]')).not.toHaveClass('ae-kit-scales');
    });
  });
});

describe('theme/mergeAiKitTheme', () => {
  it('themes components and portals under an ae-kit root without AiKitProvider', () => {
    renderWithProvider(
      <MantineProvider theme={mergeAiKitTheme()}>
        <div className={AI_KIT_SCOPE_CLASS}>
          <Button>Global</Button>
          <Portal>
            <span>In portal</span>
          </Portal>
        </div>
      </MantineProvider>,
    );
    expect(screen.getByRole('button', { name: 'Global' })).toHaveClass('button');
    expect(screen.getByText('In portal').closest(`.${AI_KIT_SCOPE_CLASS}`)).not.toBeNull();
  });

  it('moves an open portal to the new look', () => {
    const tree = (look: 'default' | 'modern') => (
      <MantineProvider>
        <AiKitProvider look={look}>
          <Portal>
            <span>In portal</span>
          </Portal>
        </AiKitProvider>
      </MantineProvider>
    );
    const { rerender } = renderWithProvider(tree('default'));
    const node = screen.getByText('In portal').closest('[data-portal]');
    expect(node).not.toHaveClass('ae-look-modern');
    rerender(tree('modern'));
    expect(node).toHaveClass('ae-look-modern');
    rerender(tree('default'));
    expect(node).not.toHaveClass('ae-look-modern');
  });

  it('ignores a look that holds a function instead of stripping it', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const looks = [{ name: 'paper', theme: { fontFamily: () => 'serif' } }] as never;
    const { getByText } = render(
      <AiKitProvider looks={looks} look="paper">
        <span>content</span>
      </AiKitProvider>,
    );
    expect(getByText('content')).toBeTruthy();
    expect(error.mock.calls.flat().join(' ')).toContain('not plain JSON data');
    error.mockRestore();
  });
});
