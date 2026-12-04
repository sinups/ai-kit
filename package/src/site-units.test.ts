import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mergeByName, mergeGuides, mergeUnreleased } from '../../site/app/data/units/merge';

const ROOT = join(__dirname, '..', '..');
const DATA = join(ROOT, 'site/app/data/units');
const PREVIEWS = join(ROOT, 'site/app/components/previews/units');
const SHARED = ['index', 'types', 'merge'];

type Update = { name: string; description: string };
type Release = { id: string; components: string[]; updates?: Update[] };

function units(directory: string, extension: string): string[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith(extension))
    .map((file) => file.slice(0, -extension.length))
    .filter((name) => !SHARED.includes(name))
    .sort();
}

describe('site units', () => {
  describe('mergeByName', () => {
    const base = [
      { name: 'Wizard', text: 'old wizard' },
      { name: 'Markdown', text: 'old markdown' },
    ];

    it('returns the list itself when no unit adds a doc', () => {
      expect(mergeByName(base, [])).toBe(base);
    });

    it('replaces a doc of the same name in place and appends a new one', () => {
      expect(
        mergeByName(base, [
          { name: 'Spinner', text: 'new spinner' },
          { name: 'Wizard', text: 'new wizard' },
        ])
      ).toEqual([
        { name: 'Wizard', text: 'new wizard' },
        { name: 'Markdown', text: 'old markdown' },
        { name: 'Spinner', text: 'new spinner' },
      ]);
    });

    it('takes the last doc when two units name the same component', () => {
      expect(
        mergeByName(base, [
          { name: 'Wizard', text: 'first' },
          { name: 'Wizard', text: 'second' },
        ])[0]
      ).toEqual({ name: 'Wizard', text: 'second' });
    });
  });

  describe('mergeGuides', () => {
    const base: Record<string, { motion?: string[]; responsive?: string[] }> = {
      Wizard: { motion: ['slides'], responsive: ['fills'] },
    };

    it('replaces only the sections a unit writes and keeps the rest', () => {
      expect(mergeGuides(base, [{ Wizard: { motion: ['glides'] } }])).toEqual({
        Wizard: { motion: ['glides'], responsive: ['fills'] },
      });
    });

    it('adds the guide of a component that had none', () => {
      expect(mergeGuides(base, [{}, { Spinner: { motion: ['spins'] } }])).toEqual({
        Wizard: { motion: ['slides'], responsive: ['fills'] },
        Spinner: { motion: ['spins'] },
      });
    });

    it('leaves the base guides untouched', () => {
      mergeGuides(base, [{ Wizard: { motion: ['glides'] } }]);
      expect(base.Wizard.motion).toEqual(['slides']);
    });
  });

  describe('mergeUnreleased', () => {
    const releases: Release[] = [
      {
        id: 'unreleased',
        components: ['SetupGuide'],
        updates: [{ name: 'Wizard', description: 'New look' }],
      },
      { id: 'v0.9.0', components: ['Wizard'] },
    ];
    const empty: { updates: Update[]; components: string[] } = { updates: [], components: [] };

    it('returns the releases themselves when no unit adds a line', () => {
      expect(mergeUnreleased(releases, [empty, empty])).toBe(releases);
    });

    it('adds updates and new components to the unreleased entry only', () => {
      const merged = mergeUnreleased(releases, [
        empty,
        {
          updates: [{ name: 'Markdown', description: 'Links pass 4.5:1' }],
          components: ['Spinner', 'SetupGuide'],
        },
      ]);
      expect(merged[0]).toEqual({
        id: 'unreleased',
        components: ['SetupGuide', 'Spinner'],
        updates: [
          { name: 'Wizard', description: 'New look' },
          { name: 'Markdown', description: 'Links pass 4.5:1' },
        ],
      });
      expect(merged[1]).toBe(releases[1]);
    });

    it('continues the line of a component that already has one', () => {
      const merged = mergeUnreleased(releases, [
        { updates: [{ name: 'Wizard', description: 'Touch targets are 40px' }], components: [] },
      ]);
      expect(merged[0].updates).toEqual([
        { name: 'Wizard', description: 'New look. Touch targets are 40px' },
      ]);
      expect(releases[0].updates).toEqual([{ name: 'Wizard', description: 'New look' }]);
    });
  });

  describe('registries', () => {
    const data = units(DATA, '.ts');
    const previews = units(PREVIEWS, '.tsx');
    const tokens = readdirSync(join(__dirname, 'theme'))
      .map((file) => file.match(/^component-tokens\.([a-z-]+)\.ts$/)?.[1])
      .filter((unit): unit is string => Boolean(unit));

    it('has a data module, a preview module and a token file for the same units', () => {
      expect(previews).toEqual(data);
      expect(data.filter((unit) => !tokens.includes(unit))).toEqual([]);
    });

    it('registers every data module', () => {
      const index = readFileSync(join(DATA, 'index.ts'), 'utf8');
      expect(data.filter((unit) => !index.includes(`"@/app/data/units/${unit}"`))).toEqual([]);
    });

    it('registers every preview module', () => {
      const index = readFileSync(join(PREVIEWS, 'index.ts'), 'utf8');
      expect(
        previews.filter((unit) => !index.includes(`"@/app/components/previews/units/${unit}"`))
      ).toEqual([]);
    });
  });
});
