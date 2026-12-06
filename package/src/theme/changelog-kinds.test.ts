import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { kindsOf } from '../../../site/app/data/changelog-kinds';

describe('changelog entry kinds', () => {
  it.each([
    [
      'Modern: the card takes the panel radius of the other agent cards. Default fix: the card was the only agent card painted on the page background',
      ['fix', 'default', 'modern'],
    ],
    [
      'Fix: a dimmed card that is also inactive returns to the full name color on hover and focus again',
      ['fix', 'default'],
    ],
    [
      'Refactor: the facts list scrolls under its pinned search; looks the same in both looks',
      ['refactor'],
    ],
    [
      'New props: `scrollable` makes the list fill its flex parent and scroll its body under a fixed toolbar',
      ['new'],
    ],
    [
      'Modern: notice buttons follow the agent cards – the primary button filled with the ink instead of raised, no longer a fix',
      ['modern'],
    ],
    ['Docs: the page names the props it shows', ['docs']],
    ['Fix in the Modern look: the badge keeps its height', ['fix', 'modern']],
    ['Default and Modern: the row is 28px', ['default', 'modern']],
    ['Deprecated alias of `--ae-entity-list-create-bg`', ['deprecated']],
    ['The tooltip no longer covers the button', ['fix']],
    [
      'New `locale` prop for the times of Recent denials. Default change: the times are written in `en` by default',
      ['new', 'default'],
    ],
    [
      'Changes in both looks: the error is one row with Retry instead of a card. Docs: the main example is a running group',
      ['default', 'modern', 'docs'],
    ],
    [
      'New `footer` prop: a line under the composer. Default is unchanged, with one defect fix: on screens narrower than 36em the row wraps',
      ['new', 'fix', 'default'],
    ],
    [
      'Fix: In both looks the copy button under a message is reachable with Tab (it had `tabIndex={-1}`)',
      ['fix', 'default'],
    ],
    [
      'Modern look: categories are quiet 28px pills without a ring. In both looks the first category is picked',
      ['default', 'modern'],
    ],
    [
      'Fix: In both looks Enter and Escape no longer jump or close while an input method composes text',
      ['fix', 'default'],
    ],
  ])('%s', (text, kinds) => {
    expect(kindsOf(text)).toEqual(kinds);
  });
});

const UNITS_DIR = join(__dirname, '../../../site/app/data/units');
const KIND_PREFIX =
  /^(New\b|(Fix|Default change|Default fix|Default|Modern look|Modern|Both looks|Deprecated|Docs|Refactor)\b[^:]{0,40}:)/;
const PENDING_NAMES = new Set([
  'AgentChat',
  'ChatInspectorLayout',
  'MasterDetail',
  'ArtifactPanel',
  'StatusPanel',
  'AgentDetail',
]);
const PENDING_FILES = new Set(['fam-messages.ts']);

function unitEntries(file: string): Array<{ name: string; description: string }> {
  const source = readFileSync(join(UNITS_DIR, file), 'utf8');
  const start = source.indexOf('export const changelog');
  if (start === -1) return [];
  const end = source.indexOf('export const heights', start);
  const block = source.slice(start, end === -1 ? undefined : end);
  const constants = new Map(
    [...source.matchAll(/const ([A-Z_]+) =\s*(["'`])((?:\\.|(?!\2)[\s\S])*)\2/g)].map((match) => [
      match[1],
      match[3],
    ])
  );
  return [
    ...block.matchAll(
      /name:\s*["'`]([^"'`]+)["'`],\s*description:\s*(["'`])((?:\\.|(?!\2)[\s\S])*)\2/g
    ),
  ].map((match) => ({
    name: match[1],
    description: match[3].replace(
      /^\$\{([A-Z_]+)\}/,
      (whole, constant: string) => constants.get(constant) ?? whole
    ),
  }));
}

describe('unreleased unit changelog entries', () => {
  it('start with their kind: New, Fix, Default change, Modern look, Deprecated, Docs or Refactor', () => {
    const files = readdirSync(UNITS_DIR).filter(
      (file) => file.endsWith('.ts') && !['index.ts', 'merge.ts', 'types.ts'].includes(file)
    );
    const unlabelled = files
      .filter((file) => !PENDING_FILES.has(file))
      .flatMap((file) =>
        unitEntries(file)
          .filter((entry) => !PENDING_NAMES.has(entry.name) && !entry.name.startsWith('Settings'))
          .filter((entry) => !KIND_PREFIX.test(entry.description))
          .map((entry) => `${file} ${entry.name}: ${entry.description.slice(0, 60)}`)
      );
    expect(unlabelled).toEqual([]);
  });
});
