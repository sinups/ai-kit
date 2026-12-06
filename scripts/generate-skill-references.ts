import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITE = path.join(ROOT, 'site');
const OUT = path.join(ROOT, 'skills/ai-kit/references');
const CHECK = process.argv.includes('--check');

type TextBlock = { type: 'code' | 'usage'; title: string; content: string };
type ExampleBlock = { type: 'example'; title: string; code: string; previewId: string };
type Block = TextBlock | ExampleBlock;

type ApiProp = {
  name: string;
  type: string;
  required: boolean;
  description?: string;
  defaultValue?: string;
};

type Guide = {
  whenToUse?: string[];
  whenNotToUse?: string[];
  keyboard?: { keys: string[]; action: string }[];
  accessibility?: string[];
  motion?: string[];
  responsive?: string[];
  notesForAi?: string[];
};

const cell = (value: string) => value.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const fence = (code: string, lang = 'tsx') => [`\`\`\`${lang}`, code.trim(), '```'].join('\n');
const bullets = (items: string[]) => items.map((item) => `- ${item}`).join('\n');

function leadSentence(text: string): string | undefined {
  const flat = text.replace(/\s+/g, ' ').trim();
  let inCode = false;
  for (let i = 0; i < flat.length; i += 1) {
    if (flat[i] === '`') {
      inCode = !inCode;
    }
    if (!inCode && /[.!?]/.test(flat[i] ?? '') && (i === flat.length - 1 || flat[i + 1] === ' ')) {
      return flat.slice(0, i + 1);
    }
  }
  return flat || undefined;
}

async function main() {
  process.chdir(SITE);
  const docs = await import(path.join(SITE, 'app/data/component-docs.ts'));
  const { COMPONENT_GROUPS } = await import(path.join(SITE, 'app/data/sidebar.ts'));
  const { getComponentProps } = await import(
    path.join(SITE, 'app/components/[id]/api-reference.ts')
  );
  const { getComponentGuide } = await import(path.join(SITE, 'app/data/component-guides.ts'));
  const { COMPONENT_SEO } = await import(path.join(SITE, 'app/utils/component-seo.ts'));
  const { SITE_URL } = await import(path.join(SITE, 'app/lib/site.ts'));

  const docByName = new Map<string, { name: string; blocks?: Block[] }>(
    docs.COMPONENT_DOCS.map((doc: { name: string }) => [doc.name, doc])
  );

  const files = new Map<string, string>();
  const catalog: string[] = [
    '# AI UI Kit catalog',
    '',
    'Generated from the docs site – every component with its slug and what it is. Read `items/<slug>.md` before',
    'using one. Everything imports from `@sinups/ai-kit`.',
  ];

  for (const group of COMPONENT_GROUPS as { title: string; components: string[] }[]) {
    const names = group.components.filter((name) => docByName.has(name));
    if (names.length === 0) {
      continue;
    }
    catalog.push(
      '',
      `## ${group.title}`,
      '',
      '| Component | Slug | What it is |',
      '| --- | --- | --- |'
    );

    for (const name of names) {
      const doc = docByName.get(name)!;
      const slug: string = docs.componentIdFromName(name);
      const blocks: Block[] = doc.blocks ?? docs.buildComponentBlocks(name);
      const codeBlocks = blocks.filter((block): block is TextBlock => block.type === 'code');
      const [code, ...extraCode] = codeBlocks;
      const usage = blocks.filter((block): block is TextBlock => block.type === 'usage');
      const examples = blocks.filter((block): block is ExampleBlock => block.type === 'example');
      const firstSentence = leadSentence(usage[0]?.content ?? '');
      const summary: string =
        COMPONENT_SEO[name]?.description ?? firstSentence ?? `${name} component.`;
      const props = (getComponentProps(name) ?? []) as ApiProp[];
      const guide = getComponentGuide(name) as Guide | undefined;

      catalog.push(`| ${name} | \`${slug}\` | ${cell(summary)} |`);

      const lines: string[] = [
        `# ${name}`,
        '',
        summary.trim(),
        '',
        `- Page: ${SITE_URL}/docs/${slug}`,
        `- Group: ${group.title}`,
        `- Import: \`${docs.componentImportLine(name)}\``,
      ];
      if (guide?.whenToUse) {
        lines.push('', '### When to use', '', bullets(guide.whenToUse));
      }
      if (guide?.whenNotToUse) {
        lines.push('', '### When not to use', '', bullets(guide.whenNotToUse));
      }
      if (code) {
        lines.push('', '### Usage', '', fence(code.content));
      }
      for (const block of extraCode) {
        lines.push('', `### ${block.title}`, '', fence(block.content));
      }
      for (const block of usage) {
        lines.push(
          '',
          `### ${block.title === 'Usage' ? 'Notes' : block.title}`,
          '',
          block.content.trim()
        );
      }
      if (examples.length > 0) {
        lines.push('', '### Examples');
        for (const example of examples) {
          lines.push('', `#### ${example.title}`, '', fence(example.code));
        }
      }
      if (props.length > 0) {
        lines.push(
          '',
          '### Props',
          '',
          '| Name | Type | Default | Description |',
          '| --- | --- | --- | --- |'
        );
        for (const prop of props) {
          const name = prop.required ? `${prop.name} (required)` : prop.name;
          const fallback = prop.defaultValue ? `\`${cell(prop.defaultValue)}\`` : '';
          lines.push(
            `| ${name} | \`${cell(prop.type)}\` | ${fallback} | ${cell(prop.description ?? '')} |`
          );
        }
      }
      if (guide?.keyboard) {
        lines.push(
          '',
          '### Keyboard',
          '',
          bullets(guide.keyboard.map((row) => `${row.keys.join(' / ')}: ${row.action}`))
        );
      }
      if (guide?.accessibility) {
        lines.push('', '### Accessibility', '', bullets(guide.accessibility));
      }
      if (guide?.motion) {
        lines.push('', '### Motion', '', bullets(guide.motion));
      }
      if (guide?.responsive) {
        lines.push('', '### Responsive behavior', '', bullets(guide.responsive));
      }
      if (guide?.notesForAi) {
        lines.push('', '### Notes for AI', '', bullets(guide.notesForAi));
      }

      files.set(`items/${slug}.md`, `${lines.join('\n')}\n`);
    }
  }
  files.set('catalog.md', `${catalog.join('\n')}\n`);

  const { renderLookMarkdown } = await import(path.join(SITE, 'app/lib/look-docs.ts'));
  const { AE_KEYFRAMES, AE_TOKEN_META } = await import(
    path.join(ROOT, 'package/src/theme/token-meta.ts')
  );
  const { AE_TOKENS } = await import(path.join(ROOT, 'package/src/theme/tokens.ts'));
  const { AE_COMPONENT_TOKENS } = await import(
    path.join(ROOT, 'package/src/theme/component-tokens.ts')
  );
  const { AI_KIT_ACCENTS, AI_KIT_DENSITIES, AI_KIT_LOOKS, AI_KIT_RADII } = await import(
    path.join(ROOT, 'package/src/theme/ai-kit-settings.ts')
  );
  const looks: string[] = renderLookMarkdown({
    values: {
      looks: AI_KIT_LOOKS,
      accents: AI_KIT_ACCENTS,
      radii: AI_KIT_RADII,
      densities: AI_KIT_DENSITIES,
      keyframes: AE_KEYFRAMES,
    },
    tokens: [
      ...(AE_TOKENS as string[]).map((name) => ({ name, ...AE_TOKEN_META[name] })),
      ...Object.entries(
        AE_COMPONENT_TOKENS as Record<string, { component: string; kind: string; description: string }>
      ).map(([name, meta]) => ({
        name,
        group: meta.component,
        kind: meta.kind,
        description: meta.description,
        perScheme: false,
      })),
    ],
  });
  files.set(
    'looks.md',
    [
      '# Custom looks',
      '',
      'Generated from the docs site – how to write, check and apply a look of the kit as data.',
      '',
      ...looks,
      '',
    ].join('\n')
  );

  const stale: string[] = [];
  const existing = fs.existsSync(path.join(OUT, 'items'))
    ? fs.readdirSync(path.join(OUT, 'items'))
    : [];
  for (const file of existing) {
    if (!files.has(`items/${file}`)) {
      stale.push(`items/${file}`);
    }
  }
  for (const [file, content] of files) {
    const target = path.join(OUT, file);
    const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
    if (current !== content) {
      stale.push(file);
    }
  }

  if (CHECK) {
    if (stale.length > 0) {
      process.stderr.write(
        `Skill references are out of date (${stale.length} files). Run: yarn skill:references\n`
      );
      process.exit(1);
    }
    process.stdout.write(`${files.size} skill reference files are up to date\n`);
    return;
  }

  fs.rmSync(OUT, { recursive: true, force: true });
  for (const [file, content] of files) {
    const target = path.join(OUT, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  process.stdout.write(`Wrote ${files.size} skill reference files\n`);
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`
  );
  process.exit(1);
});
