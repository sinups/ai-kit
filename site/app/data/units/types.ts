import type { ChangelogUpdate } from "@/app/data/changelog";
import type { ComponentDoc } from "@/app/data/component-docs";
import type { ComponentGuide } from "@/app/data/component-guides";

export type UnitDocs = ComponentDoc[];

export type UnitGuides = Record<string, ComponentGuide>;

export type UnitChangelog = {
  updates: ChangelogUpdate[];
  components: string[];
};

export type PreviewHeight = string | { default: string; modern: string };

export type UnitHeights = Record<string, PreviewHeight>;

export type UnitData = {
  docs: UnitDocs;
  guides: UnitGuides;
  changelog: UnitChangelog;
  heights: UnitHeights;
};
