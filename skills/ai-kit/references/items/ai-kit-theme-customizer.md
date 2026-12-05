# AiKitThemeCustomizer

Appearance settings for end users: Color (accent swatches), Radius, Density and Mode (light, dark, auto), plus a Reset button.

- Page: https://sinups.github.io/ai-kit/docs/ai-kit-theme-customizer
- Group: Settings
- Import: `import { AiKitThemeCustomizer } from "@sinups/ai-kit";`

### When to use

- An appearance section where people pick the chat's color, radius, density and light or dark mode
- Previewing a choice while hovering it before it is saved – set `preview`

### When not to use

- Setting the theme in code – pass props to `AiKitProvider`
- A general settings screen – wrap this inside `SettingsLayout` or `SettingsModal` with your other sections

### Usage

```tsx
"use client";

import { AiKitProvider, AiKitThemeCustomizer, SettingRow, SettingsSection } from "@sinups/ai-kit";

export function AppearanceSettings() {
  return (
    <AiKitProvider persistKey="ai-kit-theme">
      <SettingsSection title="Appearance">
        <AiKitThemeCustomizer />
      </SettingsSection>
    </AiKitProvider>
  );
}
```

### Notes

Appearance settings for end users: Color (accent swatches), Radius, Density and Mode (light, dark, auto), plus a Reset button. Without `value` and `defaultValue` it reads and changes the nearest AiKitProvider, so every kit component under that provider updates at once and `persistKey` on the provider saves the choice. Pass `value` and `onChange` to control it yourself (for example to store the settings on the server and feed them to AiKitProvider as props), or `defaultValue` for uncontrolled use without a provider. `accents` limits the offered colors to a subset of `AI_KIT_ACCENTS`; every accent passes contrast checks in both schemes. `sections` hides sections, for example `{ mode: false }` when the host app owns the color scheme. It fits a 360px panel as well as a settings page column. See Theming (/docs/theming).

### Examples

#### Wide, with a live sample

```tsx
const [settings, setSettings] = useState<AiKitThemeSettings>({ accent: "blue" });

<Grid>
  <Grid.Col span={{ base: 12, md: 5 }}>
    <AiKitThemeCustomizer value={settings} onChange={setSettings} sections={{ mode: false }} />
  </Grid.Col>
  <Grid.Col span={{ base: 12, md: 7 }}>
    <AiKitProvider {...settings}>
      <InputBar status="ready" onSend={handleSend} onStop={handleStop} />
    </AiKitProvider>
  </Grid.Col>
</Grid>
```

#### Narrow, controlled

```tsx
<div style={{ width: 360 }}>
  <AiKitThemeCustomizer value={settings} onChange={setSettings} sections={{ mode: false }} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | `AiKitThemeSettings` |  | Controlled settings; without `value` and `defaultValue` the nearest `AiKitProvider` is used |
| defaultValue | `AiKitThemeSettings` |  | Initial settings for uncontrolled use without a provider |
| onChange | `(settings: AiKitThemeSettings) => void` |  | Called with the full settings after every change and after reset |
| accents | `readonly AiKitAccent[]` | `AI_KIT_ACCENTS` | Accents offered in the Color section, a subset of `AI_KIT_ACCENTS` |
| sections | `Partial<Record<'color' \| 'radius' \| 'density' \| 'mode', boolean>>` |  | Hides sections, for example when the host controls the color scheme itself |
| labels | `Partial<AiKitThemeCustomizerLabels>` |  | Overrides of the default English labels |
| preview | `boolean` | `false` | Shows an option live while it is hovered or focused and restores the stored theme when it is left; needs an `AiKitProvider` |

### Keyboard

- Tab: Moves between options and the Reset button
- Enter / Space: Picks the focused option, or resets

### Accessibility

- Each section is a `role="group"` labelled by its title
- Options are buttons with `aria-pressed` on the selected one, and color options also show the color name
- The Reset icon button has an `aria-label` and a tooltip

### Motion

- No motion of its own; with `preview`, focusing or hovering an option shows it live and leaving restores the stored theme

### Responsive behavior

- Options wrap onto more lines in a narrow container
- In the Modern look options are 28px pills with a hairline edge, the selected one is tinted, section labels are 13px regular and the title is 15px
- On touch screens options grow to 40px and the Reset button keeps its size but answers taps across a 40px area
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Without `value` and `defaultValue` it reads and changes the nearest `AiKitProvider` – usually all you need
- Pass `value` and `onChange` to drive the provider's props yourself
- Hide a section with `sections`, for example `{ mode: false }` when your app owns the color scheme
- `preview` works only with a provider above it
