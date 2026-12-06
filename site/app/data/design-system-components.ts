import { AE_COMPONENT_TOKENS } from "@sinups/ai-kit";
import { componentIdFromName } from "@/app/data/component-docs";
import { deprecatedReplacement, measureOf, sampleOf, type TokenGroup, type TokenRow } from "@/app/data/design-system";
import { COMPONENT_GROUPS } from "@/app/data/sidebar";

export type ComponentTokenSection = {
  slug: string;
  title: string;
  count: number;
  deprecated: number;
  components: TokenGroup[];
};

const OTHER = "Shared parts";

function slugOf(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function rowOf(name: string, meta: (typeof AE_COMPONENT_TOKENS)[keyof typeof AE_COMPONENT_TOKENS]): TokenRow {
  const token = `--ae-${name}`;
  const deprecated = deprecatedReplacement(meta.description);
  return {
    name: token,
    token,
    description: meta.description,
    kind: meta.kind,
    sample: sampleOf(name, meta.kind),
    measure: measureOf(name, meta.kind),
    ...(deprecated ? { deprecated } : {}),
  };
}

function build(): ComponentTokenSection[] {
  const byComponent = new Map<string, TokenRow[]>();
  for (const [name, meta] of Object.entries(AE_COMPONENT_TOKENS)) {
    const rows = byComponent.get(meta.component) ?? [];
    rows.push(rowOf(name, meta));
    byComponent.set(meta.component, rows);
  }
  const placed = new Set<string>();
  const sections = [...COMPONENT_GROUPS, { title: OTHER, components: [...byComponent.keys()] }].map((group) => {
    const components = group.components
      .filter((component) => byComponent.has(component) && !placed.has(component))
      .map((component): TokenGroup => {
        placed.add(component);
        const rows = byComponent.get(component) ?? [];
        return {
          id: componentIdFromName(component),
          title: component,
          href: group.title === OTHER ? undefined : `/docs/${componentIdFromName(component)}`,
          rows: [...rows.filter((row) => !row.deprecated), ...rows.filter((row) => row.deprecated)],
        };
      });
    const rows = components.flatMap((component) => component.rows);
    return {
      slug: slugOf(group.title),
      title: group.title,
      count: rows.length,
      deprecated: rows.filter((row) => row.deprecated).length,
      components,
    };
  });
  return sections.filter((section) => section.components.length > 0);
}

export const COMPONENT_TOKEN_SECTIONS: ComponentTokenSection[] = build();

export function getComponentTokenSection(slug: string): ComponentTokenSection | undefined {
  return COMPONENT_TOKEN_SECTIONS.find((section) => section.slug === slug);
}
