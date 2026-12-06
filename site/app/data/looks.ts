export type LookField = {
  name: string;
  type: string;
  required: boolean;
  description: string;
};

export const LOOK_SUMMARY =
  "A look is a named set of values for the kit: settings, a Mantine theme override and `--ae-*` tokens. The kit ships two, `default` and `modern`. Any other look is an `AiKitLookConfig` object: plain data without functions, selectors or class names, so it can be stored as JSON, loaded from a server or written by a model.";

export const LOOK_FIELDS: LookField[] = [
  {
    name: "name",
    type: "string",
    required: true,
    description:
      "The value of the `look` setting that selects this look: lowercase letters, digits and dashes, starting with a letter, at most 40 characters. Not `default` or `modern`.",
  },
  {
    name: "extends",
    type: "AiKitLook",
    required: false,
    description: "The built-in look this one starts from. `default` when omitted. The look stores only what differs from it.",
  },
  {
    name: "accent",
    type: "AiKitAccent",
    required: false,
    description:
      "The accent used unless the provider gets its own `accent`. Ignored when `theme.primaryColor` is set. In a look that extends `modern` an accent recolors the filled primary actions too, not only the checked marks and step bars: Send, filled buttons and Allow take the accent instead of the near-black ink. To keep the ink with another accent, leave `accent` unset and point the `accent` token at the color in `tokens.light` and `tokens.dark`.",
  },
  {
    name: "radius",
    type: "AiKitRadius",
    required: false,
    description: "The radius used unless the provider gets its own `radius`.",
  },
  {
    name: "density",
    type: "AiKitDensity",
    required: false,
    description: "The density used unless the provider gets its own `density`.",
  },
  {
    name: "colors",
    type: "Record<string, string[] | { light: string; dark: string }>",
    required: false,
    description:
      "Theme colors added by the look, in the Mantine formats: ten shades from lightest to darkest (`theme.colors`), or a pair of existing color names, one per color scheme (`virtualColor`). At most 24 colors.",
  },
  {
    name: "theme",
    type: "MantineThemeOverride",
    required: false,
    description:
      "A Mantine theme override limited to values: `primaryColor`, `primaryShade`, `fontFamily`, `fontFamilyMonospace`, `headings`, the `fontSizes`, `lineHeights`, `spacing`, `radius` and `shadows` scales, `defaultRadius`, `colors`, `other.aiKit` and `components.X.defaultProps` limited to value-only props such as `size`, `radius`, `variant`, `color` and `withBorder`; any other prop name is rejected. The JSON Schema lists every allowed field.",
  },
  {
    name: "tokens",
    type: "{ variables?, light?, dark? }",
    required: false,
    description:
      "`--ae-*` token values in the three groups of the Mantine `cssVariablesResolver`; keys are token names without the `--ae-` prefix. `variables` holds values that do not depend on the color scheme, `light` and `dark` hold one value per scheme.",
  },
];

export const LOOK_RULES: string[] = [
  "A look changes values, not structure. Allowed: tokens listed in `AE_TOKENS` and `AE_COMPONENT_TOKENS`, the theme fields above and `components.X.defaultProps`. Not allowed: CSS selectors, class names, `styles`, `classNames`, `vars`, event handlers, props that take a function, a node or an object, private `--_*` variables and token names of your own.",
  "Every color has a value for both schemes: a token set in `tokens.light` is also set in `tokens.dark`. A color in `tokens.variables` must point at a variable or carry a `light-dark()` pair; a fixed color there is an issue.",
  "A value must fit the kind of its token: a color, a length, a shadow, a duration of at most 2000ms, an easing, a font, or one of the kit keyframes for an `anim-*` token. No value contains `;`, `{`, `}`, `<`, `>`, `\\`, `@`, a comment, or a function that loads a resource: `url(`, `image-set(`, `image(`, `cross-fade(`, `element(`, `src(`, `paint(`, `attr(`. Quotes are allowed only in a font family. A `{ light, dark }` color points at Mantine colors or at shades this look defines, not at another pair.",
  "Text keeps a contrast of at least 4.5:1 against its surface in each scheme. The validator measures the pairs it can read as fixed colors, such as `fg` on `bg` and `primary-contrast` on `primary`; check the rest on screen.",
  "Start from `extends` and store only the differences. Do not copy the values of a built-in look into the config.",
  "Change the geometry of one component only through its token. When no token exists for it, the look cannot change it.",
  "A config is ready when `validateAiKitLook` returns no issues. An issue is an error, not advice: a look with issues is ignored by the provider.",
  "After a change, look at the screens in light and dark.",
];

export const LOOK_PRECEDENCE: string[] = [
  "The host Mantine theme.",
  "The built-in look named in `extends`.",
  "The `accent`, `radius` and `density` of the look.",
  "The `accent`, `radius` and `density` props of `AiKitProvider`, and changes made through `useAiKitTheme` or the customizer.",
  "The `colors` of the look, then its `theme`. `theme.primaryColor` wins over the `accent` of the look; the `accent` prop of the provider wins over both.",
  "The `theme` prop of `AiKitProvider`.",
  "For `--ae-*` tokens: values derived from the settings, then `tokens` of the look (`variables`, then `light` and `dark`), then the `tokens` prop of `AiKitProvider`.",
];

export const LOOK_UNSUPPORTED: string[] = [
  "More than four alternating levels of providers. An `AiKitProvider` inside another one starts from the host theme and the default token values and may use a different look; a fifth alternating level (Modern, Default, Modern, Default, Modern) keeps Default fields, pills and focus rings.",
  "A third built-in look to extend. `extends` takes `default` or `modern`; a look cannot extend another custom look.",
  "New tokens, CSS rules, fonts loaded by URL, images and anything else that is not a value of an existing token or theme field.",
];

export const LOOK_EXAMPLE = {
  name: "paper",
  extends: "modern",
  accent: "indigo",
  radius: "round",
  density: "default",
  colors: {
    sand: [
      "#faf7f2",
      "#f1ebe1",
      "#e4d9c8",
      "#d5c5ab",
      "#c6b08e",
      "#b99c75",
      "#a88a63",
      "#8c7251",
      "#705b41",
      "#4f402e",
    ],
    ink: { light: "dark", dark: "gray" },
  },
  theme: {
    fontFamily: "Georgia, 'Times New Roman', serif",
    headings: { fontFamily: "Georgia, 'Times New Roman', serif" },
    components: {
      Button: { defaultProps: { size: "sm" } },
    },
  },
  tokens: {
    variables: {
      "tool-radius": "12px",
      "max-width": "720px",
      "appear-duration": "240ms",
      "user-message-bg": "light-dark(var(--mantine-color-sand-1), var(--mantine-color-dark-5))",
    },
    light: {
      bg: "#fbf9f5",
      fg: "#2b2620",
      "fg-muted": "#6b6257",
      "tool-bg": "#f3eee6",
      "tool-color": "#2b2620",
    },
    dark: {
      bg: "#1c1a17",
      fg: "#efe9df",
      "fg-muted": "#b3a999",
      "tool-bg": "#26231f",
      "tool-color": "#efe9df",
    },
  },
};

export const LOOK_APPLY_CODE = `import { AiKitProvider, type AiKitLookConfig } from "@sinups/ai-kit";
import paper from "./looks/paper.json";

const looks = [paper as AiKitLookConfig];

export function App() {
  return (
    <MantineProvider theme={appTheme}>
      <AiKitProvider looks={looks} look="paper">
        <AgentChat {...chat} />
      </AiKitProvider>
    </MantineProvider>
  );
}`;

export const LOOK_VALIDATE_CODE = `import { parseAiKitLooks, validateAiKitLook } from "@sinups/ai-kit";

const { look, issues } = validateAiKitLook(JSON.parse(text));
if (!look) {
  throw new Error(issues.join("\\n"));
}

const { looks } = parseAiKitLooks(await loadLooksFromServer());`;

export const LOOK_APPLY_NOTES: string[] = [
  "Pass the configs to `looks` and the name of one of them to `look`. `AiKitProvider` checks every config with `validateAiKitLook`, ignores the ones with issues and reports them in the console in development.",
  "A `look` name that matches no config falls back to `default`.",
  "`validateAiKitLook(value)` returns `{ look, issues }` for one config; `parseAiKitLooks(value)` keeps the valid configs of a list. Run one of them on every config that comes from outside the code.",
  "`getAiKitLookJsonSchema()` returns the JSON Schema of the config for an editor or a model. The schema covers the structure; the light and dark pairs, the duration cap and the contrast are checked only by `validateAiKitLook`.",
];

export const LOOK_AUTHORING_STEPS: string[] = [
  "Read the config: the fields, the tokens with their kind and description, and the allowed accents, radii, densities and built-in looks.",
  "Pick the built-in look that is closer to the result and name it in `extends`.",
  "Set `accent`, `radius` and `density` first. Add `theme` values for fonts and scales, then `tokens` for what the settings do not reach.",
  "Give every color a light and a dark value and keep text at 4.5:1 or more on its surface.",
  "Validate the config. Fix every issue it lists and validate again until the list is empty.",
  "Save the config as JSON and pass it to `AiKitProvider` through `looks`, with its name in `look`.",
];
