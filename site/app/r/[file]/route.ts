import { getRegistryIndex, getRegistryItem } from "@/app/lib/component-registry";
import { getLookDocument } from "@/app/lib/look-registry";
import { PACKAGE_NAME, SITE_URL } from "@/app/lib/site";
import { PACKAGE_VERSION } from "@/app/lib/package-info";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { file: "index.json" },
    { file: "look.json" },
    ...getRegistryIndex().map((item) => ({ file: `${item.slug}.json` })),
  ];
}

function json(body: unknown) {
  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === "index.json") {
    return json({
      name: PACKAGE_NAME,
      version: PACKAGE_VERSION,
      homepage: SITE_URL,
      items: getRegistryIndex(),
    });
  }
  if (file === "look.json") {
    return json(getLookDocument());
  }
  const item = await getRegistryItem(file.replace(/\.json$/, ""));
  if (!item) return new Response("Not found", { status: 404 });
  return json(item);
}
