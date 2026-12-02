import "server-only";

import { readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { COMPONENT_DOCS } from "@/app/data/component-docs";
import type { DesignSystemPage } from "@/app/data/design-system";

const PACKAGE_SRC = resolve(process.cwd(), "../package/src");
const SKIPPED_DIRS = new Set(["_demo", "_layouts"]);
const TOKEN_FILES = new Set(["vars.module.css"]);

type SourceFile = { component: string; text: string };

let sources: SourceFile[] | null = null;

function readSources(dir: string, documented: Set<string>, out: SourceFile[]) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) readSources(path, documented, out);
      continue;
    }
    if (TOKEN_FILES.has(entry.name) || /\.(test|story|stories)\./.test(entry.name)) continue;
    if (!/\.(css|tsx?)$/.test(entry.name)) continue;
    const component = basename(entry.name).split(".")[0] ?? "";
    if (documented.has(component)) out.push({ component, text: readFileSync(path, "utf-8") });
  }
}

function getSources(): SourceFile[] {
  if (!sources) {
    const documented = new Set(COMPONENT_DOCS.map((doc) => doc.name));
    sources = [];
    readSources(PACKAGE_SRC, documented, sources);
  }
  return sources;
}

export function tokenUsers(token: string): string[] {
  const pattern = new RegExp(`${token.replace(/[-]/g, "\\-")}(?![a-z0-9-])`);
  const users = new Set<string>();
  for (const source of getSources()) {
    if (pattern.test(source.text)) users.add(source.component);
  }
  return [...users].sort();
}

export function withTokenUsage(page: DesignSystemPage): DesignSystemPage {
  return {
    ...page,
    groups: page.groups.map((group) => ({
      ...group,
      rows: group.rows.map((row) =>
        row.token?.startsWith("--ae-") ? { ...row, usedIn: tokenUsers(row.token) } : row,
      ),
    })),
  };
}
