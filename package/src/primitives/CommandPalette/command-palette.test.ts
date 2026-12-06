import {
  buildPaletteSections,
  scrollOptionIntoViewport,
  type PaletteCommand,
} from './command-palette';

const COMMANDS: PaletteCommand[] = [
  { id: 'new-chat', label: 'New chat', group: 'Chat' },
  { id: 'clear', label: 'Clear conversation', group: 'Chat', keywords: ['reset'] },
  { id: 'theme', label: 'Toggle theme', group: 'Appearance' },
  { id: 'help', label: 'Help' },
];

describe('primitives/buildPaletteSections', () => {
  it('lists recent commands first and then groups in order of appearance', () => {
    const sections = buildPaletteSections(COMMANDS, '', ['theme', 'missing', 'new-chat']);
    expect(sections.map((section) => section.label)).toEqual([
      'Recent',
      'Chat',
      'Appearance',
      undefined,
    ]);
    expect(sections[0].entries.map((entry) => entry.command.id)).toEqual(['theme', 'new-chat']);
    const keys = sections.flatMap((section) => section.entries.map((entry) => entry.key));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('lists a recent command once when its id repeats', () => {
    const sections = buildPaletteSections(COMMANDS, '', ['theme', 'theme', 'help']);
    expect(sections[0].entries.map((entry) => entry.key)).toEqual(['recent:theme', 'recent:help']);
  });

  it('omits the recent section when there are no recent commands', () => {
    expect(buildPaletteSections(COMMANDS, '')[0].label).toBe('Chat');
  });

  it('searches labels and keywords and returns label indices', () => {
    const sections = buildPaletteSections(COMMANDS, 'reset', ['theme']);
    expect(sections).toHaveLength(1);
    expect(sections[0].entries[0].command.id).toBe('clear');
    expect(sections[0].entries[0].labelIndices).toEqual([]);

    const theme = buildPaletteSections(COMMANDS, 'tt', []);
    expect(theme[0].entries[0].command.id).toBe('theme');
    expect(theme[0].entries[0].labelIndices).toEqual([0, 7]);
  });
});

function boxAt(top: number, height: number) {
  const element = document.createElement('div');
  element.getBoundingClientRect = () =>
    ({ top, bottom: top + height, left: 0, right: 0, width: 0, height }) as DOMRect;
  return element;
}

describe('primitives/scrollOptionIntoViewport', () => {
  it('leaves the list alone when the option is visible', () => {
    const viewport = boxAt(100, 200);
    viewport.scrollTop = 40;
    scrollOptionIntoViewport(viewport, boxAt(120, 36));
    expect(viewport.scrollTop).toBe(40);
  });

  it('scrolls the list up to an option above it and down to one below it', () => {
    const viewport = boxAt(100, 200);
    viewport.scrollTop = 80;
    scrollOptionIntoViewport(viewport, boxAt(60, 36));
    expect(viewport.scrollTop).toBe(40);

    viewport.scrollTop = 0;
    scrollOptionIntoViewport(viewport, boxAt(290, 36));
    expect(viewport.scrollTop).toBe(26);
  });

  it('aligns the top of an option taller than the list', () => {
    const viewport = boxAt(100, 50);
    viewport.scrollTop = 0;
    scrollOptionIntoViewport(viewport, boxAt(120, 80));
    expect(viewport.scrollTop).toBe(20);
  });
});
