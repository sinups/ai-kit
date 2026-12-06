import "server-only";

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path, { join, relative, resolve } from "node:path";
import { buildComponentPrompt } from "@/app/lib/component-prompt";
import { getComponentProps } from "@/app/components/[id]/api-reference";
import {
  buildComponentBlocks,
  COMPONENT_DOCS,
  componentIdFromName,
  componentImportLine,
  type ComponentBlock,
} from "@/app/data/component-docs";
import { getComponentGuide, type ComponentGuide } from "@/app/data/component-guides";
import { COMPONENT_GROUPS } from "@/app/data/sidebar";
import { getPrimarySourcePath } from "@/app/lib/component-source";
import { INSTALL_COMMAND, PACKAGE_VERSION, PEER_DEPENDENCIES } from "@/app/lib/package-info";
import { PACKAGE_NAME, SITE_URL } from "@/app/lib/site";
import { COMPONENT_SEO } from "@/app/utils/component-seo";

const PACKAGE_SRC = resolve(process.cwd(), "../package/src");

export type RegistryIndexItem = {
  name: string;
  slug: string;
  group: string;
  description: string;
  url: string;
  json: string;
};

export type RegistryProp = {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
};

export type RegistryItem = RegistryIndexItem & {
  package: string;
  version: string;
  import: string;
  install: string;
  peerDependencies: Record<string, string>;
  usage?: string;
  codeBlocks: Array<{ title: string; code: string }>;
  notes: Array<{ title: string; text: string }>;
  examples: Array<{ title: string; code: string }>;
  props: RegistryProp[];
  guide: ComponentGuide;
  prompt: string;
  preview?: { light: string; dark: string };
  source?: { path: string; code: string };
};

function firstSentence(text: string): string {
  const flat = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();
  let inCode = false;
  for (let index = 0; index < flat.length; index += 1) {
    if (flat[index] === "`") inCode = !inCode;
    if (!inCode && /[.!?]/.test(flat[index] ?? "") && (index === flat.length - 1 || flat[index + 1] === " ")) {
      return flat.slice(0, index + 1);
    }
  }
  return flat;
}

function blocksOf(name: string): ComponentBlock[] {
  const doc = COMPONENT_DOCS.find((entry) => entry.name === name);
  return doc?.blocks ?? buildComponentBlocks(name);
}

function describe(name: string, blocks: ComponentBlock[]): string {
  const seo = COMPONENT_SEO[name]?.description;
  if (seo) return seo;
  const usage = blocks.find((block) => block.type === "usage");
  return usage && usage.type === "usage" ? firstSentence(usage.content) : `${name} component.`;
}

export function getRegistryIndex(): RegistryIndexItem[] {
  const documented = new Set(COMPONENT_DOCS.map((doc) => doc.name));
  return COMPONENT_GROUPS.flatMap((group) =>
    group.components
      .filter((name) => documented.has(name))
      .map((name) => {
        const slug = componentIdFromName(name);
        return {
          name,
          slug,
          group: group.title,
          description: describe(name, blocksOf(name)),
          url: `${SITE_URL}/docs/${slug}`,
          json: `${SITE_URL}/r/${slug}.json`,
        };
      }),
  );
}

let sourceFiles: Promise<string[]> | null = null;

async function listSourceFiles(dir = PACKAGE_SRC): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return listSourceFiles(path);
      const isSource = /\.tsx?$/.test(entry.name) && !/\.(test|story|stories)\.tsx?$/.test(entry.name);
      return isSource ? [path] : [];
    }),
  );
  return files.flat();
}

async function findSource(name: string): Promise<{ path: string; code: string } | undefined> {
  const mapped = getPrimarySourcePath(componentIdFromName(name));
  if (mapped) {
    const code = await readFile(resolve(PACKAGE_SRC, mapped), "utf-8").catch(() => null);
    if (code) return { path: mapped, code };
  }
  sourceFiles ??= listSourceFiles();
  const declaration = new RegExp(`export (?:function|const) ${name}\\b`);
  for (const file of await sourceFiles) {
    const code = await readFile(file, "utf-8");
    if (declaration.test(code)) return { path: relative(PACKAGE_SRC, file), code };
  }
  return undefined;
}

function previewExists(slug: string): boolean {
  return existsSync(path.join(process.cwd(), "public", "previews", `${slug}-light.jpg`));
}

export async function getRegistryItem(slug: string): Promise<RegistryItem | null> {
  const entry = getRegistryIndex().find((item) => item.slug === slug);
  if (!entry) return null;
  const blocks = blocksOf(entry.name);
  const code = blocks.find((block) => block.type === "code");
  return {
    ...entry,
    package: PACKAGE_NAME,
    version: PACKAGE_VERSION,
    import: componentImportLine(entry.name),
    install: INSTALL_COMMAND,
    peerDependencies: Object.fromEntries(PEER_DEPENDENCIES.map((peer) => [peer.name, peer.range])),
    usage: code && code.type === "code" ? code.content : undefined,
    codeBlocks: blocks.flatMap((block) =>
      block.type === "code" ? [{ title: block.title, code: block.content }] : [],
    ),
    notes: blocks.flatMap((block) =>
      block.type === "usage" ? [{ title: block.title, text: block.content.trim() }] : [],
    ),
    examples: blocks.flatMap((block) =>
      block.type === "example" ? [{ title: block.title, code: block.code }] : [],
    ),
    props: (getComponentProps(entry.name) ?? []).map((prop) => ({
      name: prop.name,
      type: prop.type,
      required: prop.required,
      ...(prop.defaultValue ? { default: prop.defaultValue } : {}),
      ...(prop.description ? { description: prop.description } : {}),
    })),
    guide: getComponentGuide(entry.name) ?? {},
    prompt: buildComponentPrompt(entry.name),
    ...(previewExists(entry.slug)
      ? {
          preview: {
            light: `${SITE_URL}/previews/${entry.slug}-light.jpg`,
            dark: `${SITE_URL}/previews/${entry.slug}-dark.jpg`,
          },
        }
      : {}),
    source: await findSource(entry.name),
  };
}

