"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { IconFolder, IconSearch, IconSparkles } from "@tabler/icons-react";
import { SiteKitProvider, useSiteLook } from "@/app/components/site-look";
import type { TokenGroup, TokenRow } from "@/app/data/design-system";

const MEASURE_PROPERTY = {
  color: "color",
  length: "width",
  shadow: "box-shadow",
  font: "font-family",
} as const;

function readable(value: string): string {
  const time = /^(\d*\.?\d+)(m?s)$/.exec(value);
  if (time) {
    const ms = time[2] === "s" ? Number(time[1]) * 1000 : Number(time[1]);
    return `${Math.round(ms)}ms`;
  }
  return value.replace(/(^|[(,\s])\.(\d)/g, "$10.$2").replace(/,(?=\S)/g, ", ");
}

function readValue(probe: HTMLElement, row: TokenRow): string | undefined {
  if (!row.token) return row.value;
  if (!row.measure || row.measure === "raw") {
    const raw = getComputedStyle(probe).getPropertyValue(row.token).trim();
    return raw ? readable(raw) : undefined;
  }
  const property = MEASURE_PROPERTY[row.measure];
  probe.style.setProperty(property, `var(${row.token})`);
  const value = getComputedStyle(probe).getPropertyValue(property).trim();
  probe.style.removeProperty(property);
  if (row.measure === "font") return value.split(",")[0]?.replace(/["']/g, "").trim();
  if (row.measure === "shadow" && value === "none") return "none";
  return value;
}

function useLiveValues(rows: TokenRow[]) {
  const probeRef = useRef<HTMLDivElement>(null);
  const { look } = useSiteLook();
  const [values, setValues] = useState<Record<string, string | undefined>>({});

  const measure = useCallback(() => {
    const probe = probeRef.current;
    if (!probe) return;
    setValues(Object.fromEntries(rows.map((row) => [row.name + (row.token ?? ""), readValue(probe, row)])));
  }, [rows]);

  useEffect(() => {
    const frame = requestAnimationFrame(measure);
    const observer = new MutationObserver(() => requestAnimationFrame(measure));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-mantine-color-scheme", "style"],
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [measure, look]);

  return [probeRef, values] as const;
}

function Sample({ row }: { row: TokenRow }) {
  const token = row.token ? `var(${row.token})` : undefined;
  switch (row.sample) {
    case "text":
      return (
        <span className="ds-swatch" style={{ color: token }}>
          Aa
        </span>
      );
    case "fill":
      return <span className="ds-swatch" style={{ background: token }} />;
    case "border":
      return <span className="ds-swatch" style={{ boxShadow: `inset 0 0 0 1.5px ${token}` }} />;
    case "radius":
      return <span className="ds-swatch ds-swatch--radius" style={{ borderTopLeftRadius: token }} />;
    case "shadow":
      return <span className="ds-swatch ds-swatch--shadow" style={{ boxShadow: token }} />;
    case "space":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <span className="ds-space" style={{ width: token }} />
        </span>
      );
    case "height":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <span className="ds-height" style={{ height: token }} />
        </span>
      );
    case "font-size":
      return (
        <span className="ds-swatch ds-swatch--bare" style={{ fontSize: token }}>
          Aa
        </span>
      );
    case "line-height":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <span className="ds-line" style={{ height: token }} />
        </span>
      );
    case "font-family":
      return (
        <span className="ds-swatch" style={{ fontFamily: token }}>
          Aa
        </span>
      );
    case "ease":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
            <path d="M2 26 L26 26" stroke="currentColor" strokeOpacity="0.15" />
            <path d="M2 26 C 7.3 2, 10 2, 26 2" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </span>
      );
    case "duration":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <span className="ds-duration" style={{ "--ds-duration": row.value ?? token } as CSSProperties} />
        </span>
      );
    case "pattern":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <span className="ds-pattern" data-pattern={row.pattern} />
        </span>
      );
    case "icon":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <IconSearch size={row.iconSize} />
        </span>
      );
    case "focus":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <span className="ds-focus" style={{ outlineColor: row.token ? token : undefined }} />
        </span>
      );
    case "layer":
      return (
        <span className="ds-swatch ds-swatch--bare">
          <span className="ds-layer">
            {[5, 4, 3, 2, 1].map((level) => (
              <span key={level} data-active={level === row.layer || undefined} />
            ))}
          </span>
        </span>
      );
    default:
      return <span className="ds-swatch" />;
  }
}

export function TokenTable({ group }: { group: TokenGroup }) {
  const [probeRef, values] = useLiveValues(group.rows);

  return (
    <section className="ds-group">
      <h2 className="ds-group__title">{group.title}</h2>
      {group.description && <p className="ds-group__desc">{group.description}</p>}
      <SiteKitProvider>
        <div ref={probeRef} hidden />
        <ul className="ds-table">
          {group.rows.map((row) => (
            <li key={row.name + (row.token ?? "")} className="ds-row">
              <Sample row={row} />
              <span className="min-w-0">
                <span className="ds-row__name">{row.name}</span>
                <span className="ds-row__desc">
                  {row.token ? <code>{row.token}</code> : null}
                  {row.token && row.description ? " · " : null}
                  {row.description}
                </span>
                {row.usedIn && (
                  <span className="ds-row__used">
                    {row.usedIn.length === 0
                      ? "Used by the theme only"
                      : `Used in ${row.usedIn.slice(0, 6).join(", ")}${row.usedIn.length > 6 ? ` and ${row.usedIn.length - 6} more` : ""}`}
                  </span>
                )}
              </span>
              <span className="ds-row__value">{values[row.name + (row.token ?? "")] ?? row.value ?? ""}</span>
            </li>
          ))}
        </ul>
      </SiteKitProvider>
    </section>
  );
}

export function OverviewArt({ slug }: { slug: string }) {
  switch (slug) {
    case "colors":
      return (
        <span className="flex gap-1.5">
          {["--ae-info", "--ae-success", "--ae-warning", "--ae-glow-1", "--ae-danger", "--ae-glow-2"].map((token) => (
            <span key={token} className="size-[18px] rounded-full" style={{ background: `var(${token})` }} />
          ))}
        </span>
      );
    case "typography":
      return (
        <span className="flex items-baseline gap-1.5 text-doc-text">
          <span className="text-[26px] font-medium">Aa</span>
          <span className="text-[18px] text-doc-text-muted" style={{ fontFamily: "var(--ae-font-mono)" }}>
            Aa
          </span>
        </span>
      );
    case "radius":
      return (
        <span className="flex gap-2">
          {["--ae-row-radius", "--ae-tool-radius", "--ae-radius"].map((token) => (
            <span key={token} className="ds-swatch ds-swatch--radius" style={{ borderTopLeftRadius: `var(${token})` }} />
          ))}
        </span>
      );
    case "shadows":
      return (
        <span className="flex gap-3">
          <span className="ds-art-card" style={{ boxShadow: "var(--ae-card-shadow)" }} />
          <span className="ds-art-card" style={{ boxShadow: "var(--ae-popover-shadow)" }} />
        </span>
      );
    case "spacing":
      return (
        <span className="flex items-end gap-1">
          {[6, 10, 16, 22].map((size) => (
            <span key={size} className="ds-space" style={{ width: size, height: 18 }} />
          ))}
        </span>
      );
    case "motion":
      return (
        <svg width="40" height="40" viewBox="0 0 28 28" fill="none" className="text-doc-text" aria-hidden>
          <path d="M2 26 L26 26" stroke="currentColor" strokeOpacity="0.15" />
          <path d="M2 26 C 7.3 2, 10 2, 26 2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "iconography":
      return (
        <span className="flex items-center gap-2.5 text-doc-text-muted">
          <IconSearch size={18} />
          <IconFolder size={18} />
          <IconSparkles size={18} />
        </span>
      );
    case "focus":
      return <span className="ds-focus ds-focus--art" />;
    case "layers":
      return (
        <span className="grid gap-[3px]">
          <span className="ds-art-layer" />
          <span className="ds-art-layer ds-art-layer--top" />
          <span className="ds-art-layer" />
        </span>
      );
    default:
      return null;
  }
}

export function OverviewGrid({
  cards,
}: {
  cards: Array<{ slug: string; title: string; count: number; href: string }>;
}) {
  return (
    <SiteKitProvider>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.slug} href={card.href} className="ds-card">
            <span className="ds-card__art">
              <OverviewArt slug={card.slug} />
            </span>
            <span className="ds-card__foot">
              <span>{card.title}</span>
              <span className="text-doc-text-muted">{card.count}</span>
            </span>
          </Link>
        ))}
      </div>
    </SiteKitProvider>
  );
}
