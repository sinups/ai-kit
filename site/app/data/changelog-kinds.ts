export type ChangeKind = "new" | "fix" | "default" | "modern" | "deprecated" | "docs" | "refactor";

const LABEL_RULES: Array<[RegExp, ChangeKind[]]> = [
  [/^default fix(es)?$/i, ["fix", "default"]],
  [/^fix(es)? in the modern look$/i, ["fix", "modern"]],
  [/^fix(es)?$/i, ["fix", "default"]],
  [/^(default and modern|(changes in )?both looks)$/i, ["default", "modern"]],
  [/^default( look| change)?$/i, ["default"]],
  [/^modern( look)?\b/i, ["modern"]],
  [/^new\b/i, ["new"]],
  [/^deprecated$/i, ["deprecated"]],
  [/^docs\b/i, ["docs"]],
  [/^refactor$/i, ["refactor"]],
];

const LABEL = /(?:^|[.;]\s+)([A-Z][A-Za-z ]{0,40}?):\s/g;

const GUESSES: Array<[ChangeKind, RegExp]> = [
  ["new", /^(New\b|Adds?\b)|\b(new (prop|props|token|tokens|variant|layout|component)\b|takes (a |an )?new\b|now takes\b)/i],
  ["fix", /\b(no longer|fix(es)?\b|again\b|was cut|clipped|spills?|spilled|bug)\b/i],
  ["default", /\b(in the Default look|Default look:|Default:|Default fix(es)?|Default contrast)/i],
  ["modern", /\bModern\b/],
  ["deprecated", /\bdeprecat/i],
];

const ORDER: ChangeKind[] = ["new", "fix", "default", "modern", "deprecated", "docs", "refactor"];

export function kindsOf(text: string): ChangeKind[] {
  const found = new Set<ChangeKind>();
  let labelled = false;
  let leading: ChangeKind[] = [];
  for (const match of text.matchAll(LABEL)) {
    const rule = LABEL_RULES.find(([pattern]) => pattern.test(match[1].trim()));
    if (!rule) continue;
    if (match.index === 0) leading = rule[1];
    labelled = true;
    for (const kind of rule[1]) found.add(kind);
  }
  if (!labelled) {
    for (const [kind, pattern] of GUESSES) if (pattern.test(text)) found.add(kind);
  }
  if (/^New\b/.test(text)) found.add("new");
  if (/\bdeprecat/i.test(text)) found.add("deprecated");
  if (/\b(Default fix(es)?|defect fix(es)?)\b/i.test(text)) {
    found.add("fix");
    found.add("default");
  }
  if (/\b(in|for) both looks\b/i.test(text) && !leading.includes("refactor") && !leading.includes("docs")) {
    found.add("default");
  }
  return ORDER.filter((kind) => found.has(kind));
}
