import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-static";
export const dynamicParams = false;

const SKILL_DIR = path.join(process.cwd(), "..", "skills/ai-kit");

function listFiles(dir: string, prefix: string[] = []): string[][] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return listFiles(path.join(dir, entry.name), [...prefix, entry.name]);
    return entry.name.endsWith(".md") && entry.name !== "README.md" ? [[...prefix, entry.name]] : [];
  });
}

export function generateStaticParams() {
  return listFiles(SKILL_DIR).map((segments) => ({ path: segments }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const file = path.join(SKILL_DIR, ...segments);
  if (!file.startsWith(SKILL_DIR + path.sep) || !fs.existsSync(file)) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(fs.readFileSync(file, "utf8"), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
