import "server-only";

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const PACKAGE_SRC = resolve(process.cwd(), "../package/src");

let fallbacks: Map<string, string> | null = null;

function cssFiles(dir: string, out: string[]) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) cssFiles(path, out);
    else if (entry.name.endsWith(".css")) out.push(path);
  }
}

function readArguments(text: string, open: number): string | undefined {
  let depth = 0;
  for (let index = open; index < text.length; index += 1) {
    const char = text[index];
    if (char === "(") depth += 1;
    else if (char === ")") {
      depth -= 1;
      if (depth === 0) return text.slice(open + 1, index);
    }
  }
  return undefined;
}

function resolveMantineUnits(value: string): string {
  return value
    .replace(/\brem\((-?[\d.]+)(?:px)?\)/g, (_, size: string) => `${Number(size) / 16}rem`)
    .replace(/\bem\((-?[\d.]+)(?:px)?\)/g, (_, size: string) => `${Number(size) / 16}em`);
}

function collect(): Map<string, string> {
  const counts = new Map<string, Map<string, number>>();
  const files: string[] = [];
  cssFiles(PACKAGE_SRC, files);
  for (const file of files) {
    const text = readFileSync(file, "utf-8");
    const pattern = /var\((--ae-[a-z0-9-]+)\s*,/g;
    for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
      const args = readArguments(text, match.index + 3);
      if (!args) continue;
      const value = resolveMantineUnits(args.slice(args.indexOf(",") + 1).replace(/\s+/g, " ").trim());
      if (!value) continue;
      const seen = counts.get(match[1]) ?? new Map<string, number>();
      seen.set(value, (seen.get(value) ?? 0) + 1);
      counts.set(match[1], seen);
    }
  }
  const result = new Map<string, string>();
  for (const [token, seen] of counts) {
    const [value] = [...seen].sort((a, b) => b[1] - a[1])[0];
    result.set(token, value);
  }
  return result;
}

export function tokenFallback(token: string): string | undefined {
  fallbacks ??= collect();
  return fallbacks.get(token);
}
