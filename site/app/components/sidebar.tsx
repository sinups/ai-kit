"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { normalizePath, SIDEBAR_SECTIONS } from "@/app/data/sidebar";
import { cn } from "@/lib/utils";
import { AppLogo } from "@/app/components/app-logo";
import { SearchTrigger } from "@/app/components/search-trigger";
import { SITE_LOOKS, useSiteLook } from "@/app/components/site-look";
import { FilterMenu } from "@/app/components/filter-menu";
import {
  IconBook2,
  IconBooks,
  IconLayoutSidebar,
  IconChevronRight,
  IconCompass,
  IconLayoutGrid,
  IconColorSwatch,
  IconPalette,
  IconTool,
  type Icon as TablerIcon,
} from "@tabler/icons-react";

const SECTION_ICONS: Record<string, TablerIcon> = {
  Docs: IconBook2,
  Guides: IconCompass,
  "Design System": IconColorSwatch,
  Utilities: IconTool,
};

type NavItemProps = {
  href: string;
  label: string;
  isActive: boolean;
  onNavigate?: () => void;
};

type SidebarProps = {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
};

function formatComponentLabel(label: string) {
  return label
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
}

const NAV_LINK =
  "flex items-center gap-2 w-full min-w-0 rounded-lg py-[5.25px] text-[13px] leading-[18.571px] transition-colors duration-150 hover:bg-doc-hover hover:text-doc-text";

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

function NavItem({ href, label, isActive, onNavigate }: NavItemProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        NAV_LINK,
        "pl-8 pr-3.5",
        isActive ? "bg-doc-hover text-doc-text" : "text-doc-text-muted",
      )}
    >
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SectionHead({
  icon: Icon,
  label,
  href,
  count,
  open,
  isActive,
  onToggle,
  onNavigate,
}: {
  icon: TablerIcon;
  label: string;
  href: string;
  count?: number;
  open?: boolean;
  isActive: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  return (
    <div
      className={cn(
        "group/head relative flex items-center rounded-lg transition-colors duration-150 hover:bg-doc-hover",
        isActive && "bg-doc-hover",
      )}
    >
      <Link
        href={href}
        onClick={() => {
          if (onToggle && !open) onToggle();
          onNavigate?.();
        }}
        aria-current={isActive ? "page" : undefined}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-[5.25px] pl-2 text-[13px] leading-[18.571px] font-medium text-doc-text after:absolute after:inset-0 after:rounded-[inherit]"
      >
        <Icon className="size-4 shrink-0 text-doc-text-muted" stroke={1.6} />
        <span className="truncate">{label}</span>
        {count !== undefined && (
          <span className="font-normal tabular-nums text-doc-text-subtle">{count}</span>
        )}
      </Link>
      {onToggle && (
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? `Collapse ${label}` : `Expand ${label}`}
          onClick={onToggle}
          className="relative mr-1 grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5px] text-doc-text-subtle transition-colors hover:bg-doc-hover hover:text-doc-text"
        >
          <IconChevronRight
            className={cn(
              "size-3.5 transition-transform duration-200",
              EASE,
              open && "rotate-90",
            )}
          />
        </button>
      )}
    </div>
  );
}

function Subnav({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows] duration-[240ms]",
        EASE,
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr] invisible",
      )}
    >
      <div
        className={cn(
          "min-h-0 overflow-hidden flex flex-col gap-px transition-opacity duration-200",
          open ? "opacity-100" : "opacity-0",
        )}
      >
        {children}
      </div>
    </div>
  );
}

function StylePicker() {
  const { look, setLook } = useSiteLook();
  return (
    <FilterMenu
      icon={IconPalette}
      label="Style"
      heading="Component style"
      value={look}
      onChange={setLook}
      options={SITE_LOOKS}
      className="w-full"
    />
  );
}

export function Sidebar({
  isCollapsed,
  onToggle,
  isMobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  const pathname = normalizePath(usePathname());
  const sidebarWidth = 256;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [showTopMask, setShowTopMask] = useState(false);
  const [showBottomMask, setShowBottomMask] = useState(false);

  const primarySections = SIDEBAR_SECTIONS.filter((section) => !section.components);
  const componentSections = SIDEBAR_SECTIONS.filter((section) => section.components);
  const componentCount = componentSections.reduce(
    (total, section) => total + section.items.length,
    0,
  );
  const sectionOf = (path: string) =>
    SIDEBAR_SECTIONS.find((section) => section.items.some((item) => item.href === path));
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const active = sectionOf(pathname) ?? SIDEBAR_SECTIONS.find((section) => section.href === pathname);
    return {
      [primarySections[0]?.title ?? ""]: true,
      Components: true,
      ...(active && !active.components ? { [active.title]: true } : {}),
    };
  });
  const toggleSection = (title: string) =>
    setOpenSections((previous) => ({ ...previous, [title]: !previous[title] }));

  useEffect(() => {
    onMobileOpenChange(false);
  }, [pathname, onMobileOpenChange]);

  const renderSections = (onNavigate?: () => void) => (
    <>
      <div className="px-2.5 pt-1.5">
        <SearchTrigger />
      </div>
      <nav className="flex flex-col gap-px px-2.5 pt-[10.5px]">
        <Link
          href="/"
          onClick={onNavigate}
          aria-current={pathname === "/" ? "page" : undefined}
          className={cn(
            NAV_LINK,
            "px-2 font-medium text-doc-text",
            pathname === "/" && "bg-doc-hover",
          )}
        >
          <IconBooks className="size-4 shrink-0 text-doc-text-muted" stroke={1.6} />
          <span className="truncate">Library</span>
        </Link>
        {primarySections.map((section) => {
          const href = section.href ?? section.items[0]?.href ?? "/docs";
          if (section.items.length === 1) {
            return (
              <SectionHead
                key={section.title}
                icon={SECTION_ICONS[section.title] ?? IconBook2}
                label={section.title}
                href={href}
                isActive={pathname === href}
                onNavigate={onNavigate}
              />
            );
          }
          return (
            <div key={section.title} className="flex flex-col gap-px">
              <SectionHead
                icon={SECTION_ICONS[section.title] ?? IconBook2}
                label={section.title}
                href={href}
                isActive={pathname === href && !section.items.some((item) => item.href === href)}
                open={Boolean(openSections[section.title])}
                onToggle={() => toggleSection(section.title)}
                onNavigate={onNavigate}
              />
              <Subnav open={Boolean(openSections[section.title])}>
                {section.items.map((item) => (
                  <NavItem
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    isActive={pathname === item.href}
                    onNavigate={onNavigate}
                  />
                ))}
              </Subnav>
            </div>
          );
        })}
      </nav>
      <div className="flex flex-col gap-px px-2.5 pt-[21px]">
        <StylePicker />
        <SectionHead
          icon={IconLayoutGrid}
          label="Components"
          href="/"
          count={componentCount}
          isActive={false}
          open={Boolean(openSections.Components)}
          onToggle={() => toggleSection("Components")}
          onNavigate={onNavigate}
        />
        <Subnav open={Boolean(openSections.Components)}>
          {componentSections.map((section) => (
            <div key={section.title} className="flex flex-col gap-px pt-3.5 first:pt-1.5">
              <div className="pl-8 pr-3.5 pb-[3.5px] text-xs text-doc-text-subtle">
                {section.title}
              </div>
              {section.items.map((item) => (
                <NavItem
                  key={item.href}
                  href={item.href}
                  label={formatComponentLabel(item.label)}
                  isActive={pathname === item.href}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </Subnav>
      </div>
    </>
  );

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const updateMasks = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setShowTopMask(scrollTop > 2);
      setShowBottomMask(scrollTop + clientHeight < scrollHeight - 2);
    };
    updateMasks();
  }, [isCollapsed]);

  return (
    <>
      <AnimatePresence initial={false}>
        {isMobileOpen && (
          <>
            <motion.div
              className="lg:hidden fixed inset-0 z-30 bg-black/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onMobileOpenChange(false)}
            />
            <motion.div
              className="lg:hidden fixed top-12 left-2 right-2 z-40 mt-2 rounded-[18px] border border-doc-panel-stroke bg-doc-panel shadow-doc-panel"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.14 }}
            >
              <div className="max-h-[56vh] overflow-y-auto py-2">
                {renderSections(() => onMobileOpenChange(false))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.aside
        className={cn(
          "hidden lg:block lg:sticky lg:top-0 shrink-0 overflow-hidden bg-doc-background text-doc-text",
        )}
        animate={{ width: isCollapsed ? 0 : sidebarWidth }}
        initial={{ width: sidebarWidth }}
        transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
        aria-hidden={isCollapsed}
      >
        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <motion.div
              className="flex flex-col h-dvh"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <div className="shrink-0 h-[38px] mt-2 flex items-center pl-[17.5px] pr-[10.5px]">
                <div className="flex items-center justify-between gap-2 w-full">
                  <Link
                    href="/"
                    className="flex items-center gap-2 text-sm font-medium tracking-tight text-doc-text hover:opacity-80 transition-opacity rounded-md"
                  >
                    <AppLogo className="size-5" />
                    <span className="whitespace-nowrap">AI UI Kit</span>
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center h-7 w-7 rounded-md text-doc-text-muted hover:text-doc-text hover:bg-doc-hover"
                    aria-label="Close sidebar"
                    onClick={onToggle}
                  >
                    <IconLayoutSidebar className="size-[18px]" stroke={1.6} />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0">
                <div className="relative h-full">
                  <div
                    ref={scrollRef}
                    onScroll={() => {
                      const el = scrollRef.current;
                      if (!el) return;
                      const { scrollTop, scrollHeight, clientHeight } = el;
                      setShowTopMask(scrollTop > 2);
                      setShowBottomMask(
                        scrollTop + clientHeight < scrollHeight - 2,
                      );
                    }}
                    className="h-full overflow-y-auto pb-9 [scrollbar-width:none]"
                  >
                    {renderSections()}
                  </div>
                  <div
                    className={cn(
                      "pointer-events-none absolute top-0 left-0 right-0 h-8 bg-linear-to-b from-doc-background via-doc-background/60 to-transparent transition-opacity",
                      showTopMask ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <div
                    className={cn(
                      "pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-linear-to-t from-doc-background via-doc-background/60 to-transparent transition-opacity",
                      showBottomMask ? "opacity-100" : "opacity-0",
                    )}
                  />
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>
    </>
  );
}
