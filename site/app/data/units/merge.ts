export function mergeByName<T extends { name: string }>(base: T[], overrides: T[]): T[] {
  if (overrides.length === 0) return base;
  const byName = new Map(overrides.map((item) => [item.name, item]));
  const known = new Set(base.map((item) => item.name));
  return [
    ...base.map((item) => byName.get(item.name) ?? item),
    ...[...byName.values()].filter((item) => !known.has(item.name)),
  ];
}

export function mergeGuides<G extends object>(
  base: Record<string, G>,
  overrides: Record<string, G>[],
): Record<string, G> {
  const merged = { ...base };
  for (const guides of overrides) {
    for (const [name, guide] of Object.entries(guides)) {
      merged[name] = { ...merged[name], ...guide };
    }
  }
  return merged;
}

export function mergeUnreleased<
  U extends { name: string; description: string },
  R extends { id: string; components: string[]; updates?: U[] },
>(releases: R[], additions: { updates: U[]; components: string[] }[]): R[] {
  const updates = additions.flatMap((addition) => addition.updates);
  const components = additions.flatMap((addition) => addition.components);
  if (updates.length === 0 && components.length === 0) return releases;
  return releases.map((release) => {
    if (release.id !== "unreleased") return release;
    const rows = [...(release.updates ?? [])];
    for (const update of updates) {
      const index = rows.findIndex((row) => row.name === update.name);
      if (index === -1) {
        rows.push(update);
      } else {
        const current = rows[index].description.replace(/\.$/, "");
        rows[index] = { ...rows[index], description: `${current}. ${update.description}` };
      }
    }
    return {
      ...release,
      components: [...new Set([...release.components, ...components])],
      updates: rows,
    };
  });
}
