"use client";

import { SiteKitProvider } from "@/app/components/site-look";
import { COMPONENT_SHOWCASES } from "@/app/data/component-showcase";
import { componentIdFromName } from "@/app/data/component-docs";
import { renderAgentUiPreview } from "@/app/components/agent-ui-previews";
import { ClientOnly } from "@/app/components/previews/frames";

export function ComponentPreview({ name }: { name: string }) {
  const component = COMPONENT_SHOWCASES.find(
    (item) => componentIdFromName(item.name) === componentIdFromName(name),
  );

  return (
    <ClientOnly>
      <SiteKitProvider>
        {component ? component.node : (renderAgentUiPreview(name) ?? null)}
      </SiteKitProvider>
    </ClientOnly>
  );
}
