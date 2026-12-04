# AI UI Kit skill

Source for the `sinups/ai-kit` skill referenced on the
[Skills](https://sinups.github.io/ai-kit/docs/skills) page.

A **skill** is a bundle of project-aware context an AI assistant (Agent CLI and
other coding assistants) loads when it detects a project that uses `@sinups/ai-kit`,
so it picks the right components, prop shapes, and composition patterns instead
of guessing them.

## Files

The layout follows the affectUI skill (MIT): one entry file, short always-on rules, a review checklist, worked
examples, theming, and a generated reference for every component.

- [`SKILL.md`](./SKILL.md): workflow, decision rules, design rules, wiring, the `ai-kit` commands. YAML
  frontmatter at the top drives when the skill is triggered.
- [`INSTRUCTIONS.md`](./INSTRUCTIONS.md): short rules to paste into `AGENTS.md`, `CLAUDE.md` or Cursor rules.
- [`checklist.md`](./checklist.md): sweeps and the review list to run before finishing.
- [`theming.md`](./theming.md): `AiKitProvider` settings and `--ae-*` tokens.
- `example-ai-chat.md`, `example-approvals.md`, `example-agent-run.md`: worked examples.
- `references/catalog.md` and `references/items/<slug>.md`: generated from the docs site data
  (`site/app/data/component-docs*.ts`, `component-guides.ts`, the sidebar and the package prop types). Regenerate
  with `yarn skill:references`; `yarn check:skill` (part of `yarn test`) fails when they are out of date.
- `references/looks.md`: custom looks as data, generated the same way from `site/app/data/looks.ts` and the token
  descriptions of the package (`package/src/theme/token-meta.ts`).

## Distribution

The [skills.sh](https://skills.sh) CLI identifies skills by GitHub
`<owner>/<repo>`, so the install command is:

```bash
npx skills add sinups/ai-kit
```

The CLI searches standard locations (`skills/`, root `SKILL.md`,
`.agent/skills/`, etc.) recursively, so having this file committed is enough.

## Manual install

Copy the whole `skills/ai-kit` folder (without this README) into the agent's skills folder, for example
`~/.agent/skills/ai-kit`. Every file is also served by the docs site under `/skills/ai-kit/`.

## Maintenance

Keep the hand-written files in sync with the package exports in
[`package/src/index.ts`](../../../package/src/index.ts) and the prop types of the
components it names. The skill points assistants at `llms-full.txt`, which the site
generates from the component docs (`site/app/data/component-docs*.ts`), the sidebar and
the package source, so the catalog there stays current on every site build.

## Credits

Derived from the Agent Elements skill by 21st.dev (MIT). Structure, design rules, commands and checklist follow
the affectUI skill by Florian Höller (MIT), https://github.com/flohoeller/affectui.
