import { ChangelogRows, type ChangelogRow } from "@/app/components/changelog-rows";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { componentIdFromName } from "@/app/data/component-docs";
import { CHANGELOG, type ChangelogRelease } from "@/app/data/changelog";
import { getRegistryIndex } from "@/app/lib/component-registry";
import { REPO_URL } from "@/app/lib/site";
import { buildPageMetadata } from "@/app/utils/page-metadata";

const DESCRIPTION = "Everything new in AI UI Kit, release by release – components, theming, motion and the work that runs through all of them.";

export const metadata = buildPageMetadata({
  title: "Changelog",
  description: DESCRIPTION,
  path: "/changelog",
});

const TAG_KIND: Record<string, string | undefined> = {
  Components: "component",
  Theming: "theming",
  Motion: "motion",
  Breaking: "breaking",
};

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function titleOf(release: ChangelogRelease): string {
  if (release.title) return release.title;
  const names = release.components;
  if (names.length <= 3) return names.join(names.length === 3 ? ", " : " and ").replace(/, ([^,]+)$/, " and $1");
  return `${names[0]}, ${names[1]} and ${names.length - 2} more`;
}

export default function ChangelogPage() {
  const descriptions = new Map(getRegistryIndex().map((item) => [item.name, item.description]));
  const rowsOf = (release: ChangelogRelease): ChangelogRow[] => [
    ...release.components.map((name) => ({
      name,
      href: `/docs/${componentIdFromName(name)}`,
      description: descriptions.get(name) ?? "",
      meta: "Component",
    })),
    ...(release.updates ?? []).map((update) => ({
      name: update.name,
      href: `/docs/${componentIdFromName(update.name)}`,
      description: update.description,
      meta: "Update",
    })),
  ];

  return (
    <DocPageShell>
      <header>
        <h1 className="doc-title">Changelog</h1>
        <p className="doc-p">{DESCRIPTION}</p>
      </header>
      <ol className="changelog-list">
        {CHANGELOG.map((release) => (
          <li key={release.id} id={release.id} className="changelog-release">
            <div className="min-w-0">
              <a href={`#${release.id}`} className="changelog-date">
                <time dateTime={release.date}>{dateFormat.format(new Date(release.date))}</time>
                <span className="block">
                  {release.version ? (
                    <span className="changelog-version">v{release.version}</span>
                  ) : (
                    <span className="changelog-version">Unreleased</span>
                  )}
                </span>
              </a>
            </div>
            <div className="min-w-0">
              <h3 className="changelog-title">{titleOf(release)}</h3>
              <ul className="changelog-tags" aria-label="Tags">
                {release.tags.map((tag) => (
                  <li key={tag} className="changelog-tag" data-kind={TAG_KIND[tag]}>
                    {tag}
                  </li>
                ))}
              </ul>
              {release.paragraphs.map((paragraph) => (
                <p key={paragraph} className="changelog-p">
                  {paragraph}
                </p>
              ))}
              {release.points && (
                <ul className="changelog-points">
                  {release.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {rowsOf(release).length > 0 && <ChangelogRows rows={rowsOf(release)} />}
              {release.version && (
                <p className="changelog-p">
                  <a
                    href={`${REPO_URL}/releases/tag/v${release.version}`}
                    className="doc-link"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Release notes on GitHub
                  </a>
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </DocPageShell>
  );
}
