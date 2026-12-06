import Link from "next/link";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { DocPageShell } from "@/app/components/doc-page-shell";
import {
  Bullets,
  C,
  ComponentLink,
  DocTable,
  docLinkClass,
  GuideHeader,
  GuideSection,
  P,
  Rich,
} from "@/app/components/doc-guide";
import {
  LOOK_APPLY_CODE,
  LOOK_APPLY_NOTES,
  LOOK_AUTHORING_STEPS,
  LOOK_FIELDS,
  LOOK_PRECEDENCE,
  LOOK_RULES,
  LOOK_SUMMARY,
  LOOK_UNSUPPORTED,
  LOOK_VALIDATE_CODE,
} from "@/app/data/looks";
import { LOOK_EXAMPLE_JSON, LOOK_JSON_URL } from "@/app/lib/look-docs";
import { getDocNav } from "@/app/utils/doc-nav";

const PROVIDER = `import "@mantine/core/styles.css";
import "@sinups/ai-kit/styles.css";

import { MantineProvider } from "@mantine/core";
import { AiKitProvider, McpSettingsPanel } from "@sinups/ai-kit";

export function App() {
  return (
    <MantineProvider theme={appTheme}>
      <AppHeader />
      <AiKitProvider accent="violet" radius="default" density="compact" look="modern">
        <McpSettingsPanel servers={servers} />
      </AiKitProvider>
    </MantineProvider>
  );
}`;

const CUSTOMIZER = `import { AiKitProvider, AiKitThemeCustomizer } from "@sinups/ai-kit";

export function Settings() {
  return (
    <AiKitProvider persistKey="workspace-kit-theme">
      <AiKitThemeCustomizer sections={{ mode: false }} />
    </AiKitProvider>
  );
}`;

const CONTROLLED = `import { useState } from "react";
import {
  AiKitProvider,
  AiKitThemeCustomizer,
  type AiKitThemeSettings,
} from "@sinups/ai-kit";

export function ThemeSettings() {
  const [settings, setSettings] = useState<AiKitThemeSettings>({ accent: "indigo" });

  return (
    <>
      <AiKitThemeCustomizer
        value={settings}
        onChange={(next) => {
          setSettings(next);
          saveUserPreference(next);
        }}
        accents={["gray", "indigo", "violet"]}
      />
      <AiKitProvider {...settings}>
        <ChatScreen />
      </AiKitProvider>
    </>
  );
}`;

const HOOK = `import { Button } from "@mantine/core";
import { useAiKitTheme } from "@sinups/ai-kit";

export function CompactToggle() {
  const { settings, setSettings, reset, aiKit } = useAiKitTheme();

  return (
    <>
      <Button
        onClick={() =>
          setSettings({ density: settings.density === "compact" ? "default" : "compact" })
        }
      >
        Row height: {aiKit.controlHeights.row}
      </Button>
      <Button variant="subtle" onClick={reset}>
        Reset
      </Button>
    </>
  );
}`;

const OVERRIDES = `<AiKitProvider
  accent="blue"
  theme={{
    fontFamily: "Inter, sans-serif",
    components: { Button: { defaultProps: { size: "sm" } } },
  }}
  tokens={{
    "tool-radius": "12px",
    "user-message-bg": "var(--mantine-color-blue-light)",
  }}
>
  <AgentChat {...chat} />
</AiKitProvider>`;

const HOST_SCOPE = `<AiKitProvider accent="grape">
  <MasterDetail
    list={<AgentList agents={agents} onSelect={select} />}
    detail={
      <>
        <AiKitHostScope>
          <HostToolbar />
        </AiKitHostScope>
        <AgentDetail agent={selected} />
      </>
    }
  />
</AiKitProvider>`;

const CSS_TOKENS = `.support-chat {
  --ae-max-width: 720px;
  --ae-user-message-bg: var(--mantine-color-gray-1);
  --ae-tool-radius: 6px;
}`;

const GLOBAL = `import { MantineProvider } from "@mantine/core";
import { AI_KIT_SCOPE_CLASS, mergeAiKitTheme } from "@sinups/ai-kit";

export function App() {
  return (
    <MantineProvider theme={mergeAiKitTheme(appTheme)}>
      <div className={AI_KIT_SCOPE_CLASS}>
        <Routes />
      </div>
    </MantineProvider>
  );
}`;

const DARK_TOKENS = `.support-chat {
  --ae-user-message-bg: light-dark(var(--mantine-color-blue-0), var(--mantine-color-dark-5));
}`;

const BRAND = `const theme = createTheme({
  primaryColor: "brand",
  colors: { brand: brandScale },
  fontFamily: "Geist, sans-serif",
  defaultRadius: "md",
});

<MantineProvider theme={theme}>
  <AiKitProvider look="modern" tokens={{ "user-message-bg": "var(--mantine-color-brand-light)" }}>
    <AgentChat {...chat} />
  </AiKitProvider>
</MantineProvider>`;

const OPT_OUT = `<AiKitProvider>
  <Button unstyled>Keeps Mantine defaults</Button>
  <Button data-ai-kit-unstyled>Also opted out</Button>
</AiKitProvider>`;


const TOKEN_ROWS: Array<[string, string, string, string]> = [
  ["--ae-fg", "Body text, titles", "#1a1a1a", "rgb(0 0 0 / 0.88)"],
  ["--ae-fg-muted", "Secondary text, labels", "#737373", "rgb(0 0 0 / 0.61)"],
  ["--ae-bg", "The chat column and panels", "#fff", "#fff"],
  ["--ae-tool-bg", "Tool cards and notices", "#f5f5f5", "#fff"],
  ["--ae-user-message-bg", "The user's bubble", "#f5f5f5", "rgb(0 0 0 / 0.04)"],
  ["--ae-border", "Dividers and outlines", "rgb(0 0 0 / 0.08)", "rgb(0 0 0 / 0.08)"],
  ["--ae-card-border", "Edges of cards", "= --ae-tool-border", "transparent"],
  ["--ae-card-shadow", "Lift of cards", "none", "hairline + contact shadow"],
  ["--ae-popover-shadow", "Menus and pickers", "none", "hairline + soft drop"],
  ["--ae-primary", "Send, allow, save", "primary color", "rgb(0 0 0 / 0.88)"],
  ["--ae-focus", "Keyboard focus ring", "primary color", "rgb(0 96 226 / 0.7)"],
  ["--ae-radius", "Messages, the composer", "theme lg", "theme lg"],
  ["--ae-control-radius", "Buttons and chips inside surfaces", "theme sm", "7px"],
  ["--ae-row-radius", "Hover of list rows", "6px", "5px"],
  ["--ae-appear-duration", "New messages and rows", "150ms", "380ms, with a blur"],
];

export default function ThemingPage() {
  const { previousHref, nextHref } = getDocNav("/docs/theming");

  return (
    <DocPageShell>
      <GuideHeader
        title="Theming"
        description="Theme the kit with AiKitProvider, the customizer panel and --ae-* tokens."
        previousHref={previousHref}
        nextHref={nextHref}
      >
        <P>
          Kit components read two sets of CSS variables: the Mantine variables of your theme and the
          kit&apos;s own <C>--ae-*</C> tokens from <C>@sinups/ai-kit/styles.css</C>. Without any
          provider the kit already follows your primary color, fonts and color scheme.{" "}
          <C>AiKitProvider</C> adds the kit&apos;s visual language to the stock Mantine components
          used inside the kit (buttons, inputs, badges, alerts) and exposes a small set of settings.
        </P>
      </GuideHeader>

      <GuideSection id="how-it-works" title="How theming works">
        <Bullets>
          <li>
            <C>--ae-primary</C> points at <C>--mantine-primary-color-filled</C>, <C>--ae-font-*</C>{" "}
            at the Mantine font variables, and kit radii follow <C>theme.defaultRadius</C>. A host
            that already set <C>primaryColor</C>, <C>defaultRadius</C> and fonts gets a matching kit
            without configuration.
          </li>
          <li>
            Neutral surfaces (<C>--ae-bg</C>, <C>--ae-fg</C>, <C>--ae-border</C> and the rest) have a
            light and a dark value and switch with the Mantine color scheme. The dark values follow the
            Mantine dark scale: the page is <C>--mantine-color-body</C>, the composer and code blocks
            sit one step above it on <C>--mantine-color-dark-6</C>, and borders use{' '}
            <C>dark-5</C>, so the kit matches a dark host without configuration. White text on
            accent and danger fills keeps at least 4.5:1, and selected and progress indicators keep
            3:1 against the background.
          </li>
          <li>
            <C>AiKitProvider</C> applies <C>createAiKitTheme()</C> to its subtree only. Components
            outside the provider keep the host theme.
          </li>
          <li>
            Inside the kit, filled red buttons use <C>--ae-danger-fill</C> with white text (at least
            4.5:1 in both schemes), disabled ghost and light buttons keep their look at reduced
            opacity, scrollbars appear only on hover or focus, field labels share one xs style and
            dialogs open with focus inside the body instead of on the close button.
          </li>
        </Bullets>
      </GuideSection>

      <GuideSection id="provider" title="AiKitProvider">
        <P>
          Render <C>AiKitProvider</C> inside your <C>MantineProvider</C>, around the kit screens. It
          needs the host provider: it reads the host theme and color scheme from it.
        </P>
        <DocCodeBlock code={PROVIDER} language="tsx" />
        <P>
          Mantine writes CSS variables only at the document root. The provider therefore renders a
          scoped stylesheet with the variables that differ between the host theme and the kit theme,
          and adds its scope class to portals, so menus, modals and popovers opened from kit
          components look the same as the inline content. See the{" "}
          <ComponentLink name="AiKitProvider" /> reference for the full prop list.
        </P>
      </GuideSection>

      <GuideSection id="settings" title="Settings">
        <P>Every setting is optional. An unset value keeps the host value.</P>
        <DocTable
          columns={["Prop", "Values", "Effect"]}
          rows={[
            [
              <C key="p">accent</C>,
              <span key="v">
                <C>gray</C>, <C>blue</C>, <C>indigo</C>, <C>violet</C>, <C>grape</C>, <C>pink</C>
              </span>,
              <span key="e">
                Sets <C>primaryColor</C> and a <C>primaryShade</C> per scheme. Each accent is tested
                for 4.5:1 text contrast on its fill in both schemes.
              </span>,
            ],
            [
              <C key="p">radius</C>,
              <span key="v">
                <C>sharp</C>, <C>default</C>, <C>round</C>
              </span>,
              <span key="e">
                Sets <C>defaultRadius</C> to <C>xs</C>, <C>md</C> or <C>lg</C>. Composer, card, notice,
                row and button radii scale together.
              </span>,
            ],
            [
              <C key="p">density</C>,
              <span key="v">
                <C>default</C>, <C>compact</C>
              </span>,
              <span key="e">
                <C>default</C>: 20, 24 and 28px controls and 28px rows. <C>compact</C>: 20, 22 and
                24px controls and 24px rows.
              </span>,
            ],
            [
              <C key="p">look</C>,
              <span key="v">
                <C>default</C>, <C>modern</C>
              </span>,
              <span key="e">
                <C>modern</C> swaps borders for layered shadows, uses near-black ink for the primary
                actions, a calmer blue focus ring and a softer, slower appearance of new content.
                An explicit <C>accent</C> replaces the ink as well as the Modern blue. The default
                look is unchanged.
              </span>,
            ],
            [
              <C key="p">colorScheme</C>,
              <span key="v">
                <C>light</C>, <C>dark</C>, <C>auto</C>
              </span>,
              <span key="e">
                Calls <C>setColorScheme</C> of the host provider, so it changes the color scheme of
                the whole app, not only the subtree.
              </span>,
            ],
            [
              <C key="p">persistKey</C>,
              <span key="v">string</span>,
              <span key="e">
                Saves changes made through <C>useAiKitTheme</C> or the customizer to localStorage
                under this key and restores them. Invalid stored values are ignored.
              </span>,
            ],
          ]}
        />
      </GuideSection>

      <GuideSection id="tokens" title="Design tokens">
        <P>
          The tokens most people change, with their light values in each look. Dark values come
          from the Mantine dark scale in the default look and from white ink at the same opacities
          in the Modern look. Every token, with its live value, is on the{" "}
          <Link href="/design-system" className={docLinkClass}>
            Design System
          </Link>{" "}
          pages.
        </P>
        <DocTable
          columns={["Token", "Used for", "Default · Modern"]}
          rows={TOKEN_ROWS.map(([token, usage, base, modern]) => [
            <C key="t">{token}</C>,
            <span key="u">{usage}</span>,
            <span key="v">
              {base} · {modern}
            </span>,
          ])}
        />
      </GuideSection>

      <GuideSection id="dark-mode" title="Dark mode">
        <P>
          The kit has no theme switch of its own: it follows the color scheme of your{" "}
          <C>MantineProvider</C>. Every <C>--ae-*</C> color has a light and a dark value, so a kit
          screen changes with the rest of your app. To change the scheme from a kit screen, pass{" "}
          <C>colorScheme</C> to <C>AiKitProvider</C> or show the Mode section of the customizer – both
          call <C>setColorScheme</C> of the host provider.
        </P>
        <P>
          When you override a color token, give it both values with <C>light-dark()</C>, or the
          override applies to one scheme and the other keeps the kit value:
        </P>
        <DocCodeBlock code={DARK_TOKENS} language="css" />
      </GuideSection>

      <GuideSection id="brand" title="Bring your own brand">
        <Bullets>
          <li>
            Primary color – <C>accent</C> for one of the tested accents, or your own{" "}
            <C>primaryColor</C> in the Mantine theme. Keep 4.5:1 for text on the fill.
          </li>
          <li>
            Font – <C>fontFamily</C> and <C>fontFamilyMonospace</C> in the Mantine theme; the kit
            reads both.
          </li>
          <li>
            Corners – <C>radius</C>, or <C>defaultRadius</C> in the theme; the kit radii scale with
            it.
          </li>
          <li>
            Anything else – a <C>--ae-*</C> token through <C>tokens</C> or a stylesheet.
          </li>
        </Bullets>
        <DocCodeBlock code={BRAND} language="tsx" />
      </GuideSection>

      <GuideSection id="customizer" title="Customizer panel">
        <P>
          <ComponentLink name="AiKitThemeCustomizer" /> is a ready settings panel with Color, Radius,
          Density and Mode sections. Inside a provider it edits that provider&apos;s settings.{" "}
          <C>sections</C> hides sections, for example Mode when your app controls the color scheme;{" "}
          <C>accents</C> limits the offered colors; <C>labels</C> translates the text.
        </P>
        <DocCodeBlock code={CUSTOMIZER} language="tsx" />
        <P>
          To store the settings yourself, control the panel with <C>value</C> and <C>onChange</C>{" "}
          and pass the same object to the provider. <C>defaultValue</C> makes it uncontrolled
          without a provider.
        </P>
        <DocCodeBlock code={CONTROLLED} language="tsx" />
      </GuideSection>

      <GuideSection id="hook" title="Reading and changing settings">
        <P>
          <C>useAiKitTheme()</C> returns <C>settings</C> (props plus changes), <C>defaults</C>{" "}
          (props only), <C>setSettings(patch)</C>, <C>reset()</C>, <C>hostTheme</C> and{" "}
          <C>aiKit</C>, the resolved <C>theme.other.aiKit</C> values: <C>radii</C>,{" "}
          <C>controlHeights</C>, <C>density</C>, <C>contextPadding</C> and{" "}
          <C>userMessagePadding</C>. It throws outside a provider; <C>useOptionalAiKitTheme()</C>{" "}
          returns <C>null</C> there instead.
        </P>
        <DocCodeBlock code={HOOK} language="tsx" />
      </GuideSection>

      <GuideSection id="overrides" title="Theme and token overrides">
        <P>
          <C>theme</C> is a regular <C>MantineThemeOverride</C> merged on top of the kit theme.{" "}
          <C>tokens</C> sets <C>--ae-*</C> values for the subtree; keys are token names without the{" "}
          <C>--ae-</C> prefix, typed as <C>AeTokenOverrides</C>, and win over the settings. The full
          list of names is exported as <C>AE_TOKENS</C>.
        </P>
        <DocCodeBlock code={OVERRIDES} language="tsx" />
        <P>
          Tokens are ordinary CSS custom properties, so a stylesheet can also set them on any
          ancestor of a kit component:
        </P>
        <DocCodeBlock code={CSS_TOKENS} language="css" />
      </GuideSection>

      <GuideSection id="custom-looks" title="Custom looks">
        <P>
          <Rich text={LOOK_SUMMARY} />
        </P>
        <DocTable
          columns={["Field", "Type", "Description"]}
          rows={LOOK_FIELDS.map((field) => [
            <C key="f">{field.name}</C>,
            <C key="t">{field.type}</C>,
            <Rich key="d" text={field.description} />,
          ])}
        />
        <P>A complete look. It passes the check as it is:</P>
        <DocCodeBlock code={LOOK_EXAMPLE_JSON} language="json" filename="looks/paper.json" />
        <P>Apply it:</P>
        <DocCodeBlock code={LOOK_APPLY_CODE} language="tsx" />
        <Bullets>
          {LOOK_APPLY_NOTES.map((note) => (
            <li key={note}>
              <Rich text={note} />
            </li>
          ))}
        </Bullets>
        <DocCodeBlock code={LOOK_VALIDATE_CODE} language="ts" />
        <P>The rules a look follows:</P>
        <Bullets>
          {LOOK_RULES.map((rule) => (
            <li key={rule}>
              <Rich text={rule} />
            </li>
          ))}
        </Bullets>
        <P>Which value wins, from the weakest to the strongest:</P>
        <ol className="doc-list doc-list--ordered">
          {LOOK_PRECEDENCE.map((item) => (
            <li key={item}>
              <Rich text={item} />
            </li>
          ))}
        </ol>
        <P>Writing a look, by hand or with a model:</P>
        <ol className="doc-list doc-list--ordered">
          {LOOK_AUTHORING_STEPS.map((step) => (
            <li key={step}>
              <Rich text={step} />
            </li>
          ))}
        </ol>
        <P>
          The JSON Schema, every token with its kind and description, and the allowed values are published at{" "}
          <a href={LOOK_JSON_URL} className={docLinkClass}>
            /r/look.json
          </a>
          . The{" "}
          <Link href="/docs/ai" className={docLinkClass}>
            MCP server
          </Link>{" "}
          returns the same document from <C>get_look_schema</C>, checks a config with <C>validate_look</C> and gives
          the whole task as the <C>create_look</C> prompt.
        </P>
        <P>Not supported:</P>
        <Bullets>
          {LOOK_UNSUPPORTED.map((item) => (
            <li key={item}>
              <Rich text={item} />
            </li>
          ))}
        </Bullets>
      </GuideSection>

      <GuideSection id="nesting" title="Nesting in a host app">
        <Bullets>
          <li>
            Put <C>AiKitProvider</C> below <C>MantineProvider</C>, never above it. Several providers
            with different settings can live on one page.
          </li>
          <li>
            Host UI rendered inside a kit subtree, for example your own toolbar between kit panels,
            goes into <C>AiKitHostScope</C>. It restores the host theme and host CSS variables for
            its children.
          </li>
          <li>
            If your stylesheet uses CSS layers, import <C>@sinups/ai-kit/styles.layer.css</C>{" "}
            instead of <C>styles.css</C>: it wraps the kit styles in <C>@layer mantine</C>.
          </li>
        </Bullets>
        <DocCodeBlock code={HOST_SCOPE} language="tsx" />
      </GuideSection>

      <GuideSection id="global" title="Global theme">
        <P>
          When the whole app should use the kit language, merge the kit theme into your theme
          instead of wrapping screens. <C>mergeAiKitTheme(appTheme)</C> keeps your values and fills
          the rest from the kit. Add the <C>ae-kit</C> class (<C>AI_KIT_SCOPE_CLASS</C>) to the app
          root; portals receive it from the theme. <C>createAiKitTheme(overrides)</C> returns the kit
          theme with your overrides on top, when you need the kit values to win.
        </P>
        <DocCodeBlock code={GLOBAL} language="tsx" />
      </GuideSection>

      <GuideSection id="opt-out" title="Opting out">
        <P>
          A stock component inside the kit subtree keeps its own <C>className</C>,{" "}
          <C>classNames</C> and <C>vars</C>; they add to the kit styles. To render it with plain
          Mantine styles, pass <C>unstyled</C>, <C>variant=&quot;unstyled&quot;</C> or{" "}
          <C>data-ai-kit-unstyled</C>.
        </P>
        <DocCodeBlock code={OPT_OUT} language="tsx" />
      </GuideSection>
    </DocPageShell>
  );
}
