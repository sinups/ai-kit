import { ReleaseChanges, ReleaseTags } from "@/app/components/changelog/release-changes";
import styles from "@/app/components/changelog/changelog.module.css";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { buildChangelogView, type ChangelogReleaseView } from "@/app/data/changelog";
import { componentIdFromName, COMPONENT_DOCS } from "@/app/data/component-docs";
import { COMPONENT_GROUPS } from "@/app/data/sidebar";
import { getRegistryIndex } from "@/app/lib/component-registry";
import { REPO_URL } from "@/app/lib/site";
import { buildPageMetadata } from "@/app/utils/page-metadata";

const DESCRIPTION = "Everything new in AI UI Kit, release by release – components, theming, motion and the work that runs through all of them.";

export const metadata = buildPageMetadata({
  title: "Changelog",
  description: DESCRIPTION,
  path: "/changelog",
});

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function titleOf(release: ChangelogReleaseView): string {
  if (release.title) return release.title;
  const names = release.added.flatMap((section) => section.items);
  if (names.length === 0) return release.version ? `Version ${release.version}` : "Unreleased";
  if (names.length <= 3) return names.join(names.length === 3 ? ", " : " and ").replace(/, ([^,]+)$/, " and $1");
  return `${names[0]}, ${names[1]} and ${names.length - 2} more`;
}

function summaryOf(release: ChangelogReleaseView): string {
  const added = release.added.reduce((sum, section) => sum + section.items.length, 0);
  return [
    added > 0 ? `${added} new ${added === 1 ? "component" : "components"}` : "",
    release.updatedCount > 0 ? `${release.updatedCount} updated` : "",
    release.points.length > 0 ? `${release.points.length} changes across the kit` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function ChangelogPage() {
  const releases = buildChangelogView(COMPONENT_GROUPS);
  const documented = new Set(COMPONENT_DOCS.map((doc) => doc.name));
  const names = new Set(
    releases.flatMap((release) => [
      ...release.added.flatMap((section) => section.items),
      ...release.updated.flatMap((section) => section.items.map((item) => item.name)),
    ]),
  );
  const ids = Object.fromEntries(
    [...names].filter((name) => documented.has(name)).map((name) => [name, componentIdFromName(name)]),
  );
  const descriptions = Object.fromEntries(getRegistryIndex().map((item) => [item.name, item.description]));

  return (
    <DocPageShell>
      <header>
        <h1 className="doc-title">Changelog</h1>
        <p className="doc-p">{DESCRIPTION}</p>
      </header>
      <ol className={styles.releases}>
        {releases.map((release) => (
          <li key={release.id} id={release.id} className={styles.release}>
            <div className="min-w-0">
              <a href={`#${release.id}`} className={styles.date}>
                <time dateTime={release.date}>{dateFormat.format(new Date(release.date))}</time>
                <span className={styles.version}>{release.version ? `v${release.version}` : "Unreleased"}</span>
              </a>
            </div>
            <div className="min-w-0">
              <h2 className={styles.title}>{titleOf(release)}</h2>
              <ReleaseTags tags={release.tags} />
              {release.paragraphs.map((paragraph) => (
                <p key={paragraph} className={styles.lead}>
                  {paragraph}
                </p>
              ))}
              <p className={styles.summary}>{summaryOf(release)}</p>
              {release.version && (
                <p className={styles.links}>
                  <a href={`${REPO_URL}/releases/tag/v${release.version}`} className="doc-link" target="_blank" rel="noreferrer">
                    Release notes on GitHub
                  </a>
                </p>
              )}
              <ReleaseChanges release={release} ids={ids} descriptions={descriptions} />
            </div>
          </li>
        ))}
      </ol>
    </DocPageShell>
  );
}
