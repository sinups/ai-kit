# AI UI Kit review checklist

Run this before you finish any AI UI Kit task. Copy it into your response, check every line against the code you
wrote, and fix each failure. Mark a line n/a when it can't apply (no dark mode in the app, no data view). Then run
it again. Stop when every line passes or you have told the user why one cannot.

## 1. Automated sweeps

Run these from the project root (adjust `src/`). The globs are quoted so zsh runs them too; an error message is not
a pass. Each hit is a fix unless the user asked for it.

```bash
# Restyling kit internals from the outside (class names of kit components, mantine internals inside them)
grep -rnE "\.ae-[a-z]|\[data-ae|mantine-[A-Z][A-Za-z]+-root" src --include="*.css" --include="*.scss" --include="*.tsx"

# Hex colors and hard-coded sizes next to kit components – use --ae-* tokens or Mantine variables
grep -rnE "#[0-9a-fA-F]{3,8}\b|fz=\{[0-9]+\}" src --include="*.tsx" --include="*.css"

# Demo content copied from the docs and left in (add the demo strings of the components you used)
grep -rnE "Llama 3\.3 70B|pnpm lint|InputBar\.tsx|Explain this repository|Find the cause of a bug" src --include="*.tsx"

# Hand-built agent UI next to the kit: raw JSON, bare spinners, browser confirms
grep -rnE "JSON\.stringify\([^)]*null, 2\)|<Loader\b|window\.confirm|confirm\(" src --include="*.tsx"

# Classes or helpers you removed – each must have no other users left
grep -rn "<removed class or function name>" src
```

Then run the project's type check (`tsc --noEmit` or its build), and its lint script if it has one.

## 2. Review

```
AI UI Kit review:
Choice
- [ ] Every spot uses the component the Decision rules name, and its "When not to use" doesn't apply
- [ ] Nothing hand-built is left next to the component that replaced it (old spinner, old JSON, old buttons)
- [ ] One kit for the whole product; no second agent UI kit mixed in

Props and data
- [ ] Only props from the component's page in llms-full.txt (or its exported Props type); tsc passes
- [ ] Messages and status come straight from useChat (or the app's own store), not copied into a second state
- [ ] Statuses, timers, counts, steps and labels come from real app state, not demo data
- [ ] Labels name what really happens; custom text goes through `labels`, not by editing components
- [ ] Callbacks do the real thing (approve calls the backend, retry retries) or are left out

Look and motion
- [ ] No overrides of kit internals; changes go through props, `classNames` where documented and `--ae-*` tokens
- [ ] One animated element per area (a message, a card, a panel, the composer); none side by side
- [ ] Colors stay quiet: no colored dots, rings or backgrounds added around kit components
- [ ] No duplicate information (a progress bar next to a component that shows progress, a count it already shows)
- [ ] No extra card or border wrapped around a component that already is a card
- [ ] The component sits on the page's grid; spacing between blocks comes from the container's `gap`

States
- [ ] Loading: the component's own `loading` state or running state, not a bare spinner
- [ ] Empty: the empty state shows a next step
- [ ] Error: failed calls and requests show as failed in the component, with `onRetry` where it exists
- [ ] Decisions stay visible after they are made (approval `outcome`, card `decision`)
- [ ] Dark mode: the screen is checked in both color schemes
- [ ] Brand: accent, radius and density come from `AiKitProvider`, other values from `--ae-*` tokens

Layout
- [ ] The chat has a bounded height (flex column with `minHeight: 0` down to `AgentChat`)
- [ ] Checked at about 360px and 900px+ container width; `wrapLines` below about 720px

Accessibility
- [ ] Keyboard handling, labels and reduced motion are the component's own, not overridden
- [ ] Components that need a name got one (`aria-label` on icon-only actions, titles on approvals)
```
