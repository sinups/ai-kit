"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { IconMenu3, IconSearch } from "@tabler/icons-react";
import { Sidebar } from "./sidebar";
import { SchemeSwitch, Topbar } from "./topbar";
import { useSearch } from "@/app/components/search-context";
import { SIDEBAR_SECTIONS } from "@/app/data/sidebar";
import { componentIdFromName } from "@/app/data/component-docs";

function formatComponentLabel(label: string) {
  return label
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
}

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Library";
  for (const section of SIDEBAR_SECTIONS) {
    for (const item of section.items) {
      if (item.href === pathname) {
        return section.components
          ? formatComponentLabel(item.label)
          : item.label;
      }
    }
  }
  const componentMatch = pathname.match(/^\/docs\/([^/]+)/);
  if (componentMatch) {
    const slug = componentMatch[1];
    for (const section of SIDEBAR_SECTIONS) {
      if (!section.components) continue;
      for (const item of section.items) {
        if (componentIdFromName(item.label) === slug) {
          return formatComponentLabel(item.label);
        }
      }
    }
  }
  return "Docs";
}

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { setOpen: setSearchOpen } = useSearch();
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-dvh bg-doc-background">
      <div className="flex flex-col lg:flex-row lg:items-start">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
          isMobileOpen={isMobileSidebarOpen}
          onMobileOpenChange={setIsMobileSidebarOpen}
        />
        <div
          className={`flex-1 min-w-0 flex flex-col lg:py-2 lg:pr-2 ${isSidebarCollapsed ? "lg:pl-2" : ""}`}
        >
          <div aria-hidden className="frame-edge frame-edge--top" />
          <div className="doc-panel flex flex-col overflow-clip bg-doc-panel lg:rounded-[18px] lg:border lg:border-doc-panel-stroke lg:shadow-doc-panel">
          {/* Mobile header: hamburger | title | search */}
          <header className="lg:hidden sticky top-0 z-20 flex items-center h-12 px-3 gap-1 border-b border-doc-border bg-doc-panel/95 backdrop-blur-sm">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setIsMobileSidebarOpen((prev) => !prev)}
              className="inline-flex items-center justify-center h-8 w-8 shrink-0 rounded-md text-doc-text-muted hover:text-doc-text hover:bg-doc-hover"
            >
              <IconMenu3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={scrollToTop}
              className="flex-1 min-w-0 text-center"
            >
              <span className="text-sm font-medium text-doc-text truncate block">
                {title}
              </span>
            </button>
            <SchemeSwitch />
            <button
              type="button"
              aria-label="Search documentation"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center justify-center h-8 w-8 shrink-0 rounded-md text-doc-text-muted hover:text-doc-text hover:bg-doc-hover"
            >
              <IconSearch className="h-4 w-4" />
            </button>
          </header>


          <main className="relative flex-1 px-4 pt-4 pb-24 lg:px-7">
            <div className="hidden lg:block">
              <Topbar
                onOpenSidebar={
                  isSidebarCollapsed ? () => setIsSidebarCollapsed(false) : undefined
                }
              />
            </div>
            {children}
          </main>
          </div>
          <div aria-hidden className="frame-edge frame-edge--bottom" />
        </div>
      </div>
    </div>
  );
}
