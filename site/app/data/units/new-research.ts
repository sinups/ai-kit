import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ResearchProgress",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { ResearchProgress, type ResearchSection, type ResearchSource } from "@sinups/ai-kit";

export function ResearchRun({
  run,
  onStop,
  onOpenReport,
  onDigDeeper,
}: {
  run: {
    question: string;
    status: "running" | "done" | "stopped" | "error";
    startedAt: number;
    endedAt?: number;
    sources: ResearchSource[];
    sections: ResearchSection[];
  };
  onStop: () => void;
  onOpenReport: () => void;
  onDigDeeper: (sectionId: string) => void;
}) {
  return (
    <ResearchProgress
      question={run.question}
      agent={{ name: "research-agent", displayName: "Research agent" }}
      model={{ id: "opus", name: "Claude Opus", version: "5.5" }}
      sources={run.sources}
      sections={run.sections}
      status={run.status}
      startedAt={run.startedAt}
      endedAt={run.endedAt}
      onStop={onStop}
      onOpen={onOpenReport}
      onDeeper={onDigDeeper}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A deep research run as one card. The header names the agent and its model, counts the time from `startedAt` and offers Stop while `status` is `running`; once the run ends it shows Ready, Stopped or Failed. The left column lists `sources` in the order the agent found them: the one with status `reading` is tinted and spins, read ones get a check, queued ones are quiet, skipped ones are struck through. The right column is the report: each of `sections` shows its number, title, state, word count, a one-line `summary` once written and the logos of the sources it `cites`. Click a source, or press Enter on it, to open its card with the quoted passage (`quote`, with `highlight` marked), the sections that cite it and a link to it. The footer counts read sources, citations and words and shows how many sections are written; when the run is `done` and `onOpen` is set, Open report takes its place. In the Modern look a thin wire runs from the source being read to the section being written. Pass `error` and `onRetry` with status `error` to show what went wrong. The card fills its container and folds into one column below 560px.",
      },
      {
        type: "example",
        title: "Reading a source",
        previewId: "ResearchProgress/reading",
        code: `<ResearchProgress
  question={question}
  agent={agent}
  model={model}
  sources={sources}
  sections={sections}
  startedAt={startedAt}
  onStop={stop}
  onDeeper={digDeeper}
  defaultOpenSource="stripe"
/>`,
      },
      {
        type: "example",
        title: "Finished",
        previewId: "ResearchProgress/finished",
        code: `<ResearchProgress
  question={question}
  agent={agent}
  model={model}
  sources={sources}
  sections={sections}
  status="done"
  startedAt={startedAt}
  endedAt={endedAt}
  onOpen={openReport}
/>`,
      },
      {
        type: "example",
        title: "Planning",
        previewId: "ResearchProgress/planning",
        code: `<ResearchProgress question={question} agent={agent} model={model} sources={[]} sections={[]} startedAt={startedAt} onStop={stop} />`,
      },
      {
        type: "example",
        title: "Stopped",
        previewId: "ResearchProgress/stopped",
        code: `<ResearchProgress {...run} status="stopped" startedAt={startedAt} endedAt={endedAt} />`,
      },
      {
        type: "example",
        title: "Failed",
        previewId: "ResearchProgress/error",
        code: `<ResearchProgress
  {...run}
  status="error"
  error="The search provider stopped answering after 3 retries."
  onRetry={retry}
/>`,
      },
      {
        type: "example",
        title: "Long titles, failed items and many citations",
        previewId: "ResearchProgress/long",
        code: `<ResearchProgress {...run} status="done" rows={6} onOpen={openReport} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "ResearchProgress/narrow",
        code: `<ResearchProgress {...run} onStop={stop} onDeeper={digDeeper} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ResearchProgress: {
    whenToUse: [
      "A deep research or analysis agent at work – what it has read, what it is writing and how far along it is",
      "A long run worth waiting for: every source and citation shows up as it happens, and Stop is at hand",
      "Research, due-diligence, market or competitor products that turn the web into a report",
    ],
    whenNotToUse: [
      "The finished answer with its citations – render the report with `Markdown`",
      "One agent's tool calls and steps in general – use `ToolGroup`, `AgentTree` or `BackgroundTasksPanel`",
      "A plan the person approves before the run starts – use `PlanTool` or `PlanApproval`",
      "Progress through a setup checklist – use `ProgressTracker` or `SetupGuide`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Stop, then one stop for the source list, then Dig deeper on each open section, then Open report; inside a source card opened from its row, moves between the card's links and stays in the card until it closes" },
      { keys: ["ArrowUp", "ArrowDown"], action: "The previous or next source" },
      { keys: ["Home", "End"], action: "The first or the last source" },
      { keys: ["Enter", "Space"], action: "Opens the card of the focused source and moves focus into it" },
      { keys: ["Escape"], action: "Closes the source card and returns focus to its row" },
    ],
    accessibility: [
      "The card is a region named after the question: Deep research: …",
      "Sources are a labeled list of buttons with one tab stop; each reads its title, site and state (read, reading now, queued, skipped, could not be read) and says whether its card is open",
      "Sections are an ordered list; each reads its title and state, word count and how many sources it cites",
      "A polite live region says which source is being read or which section is being written, and when the report is ready",
      "The sections counter reads 2 of 5 sections written; footer labels stay readable to screen readers when they are hidden on narrow cards",
      "Queued items are told apart by a muted color and their mark, not by fading the text, so every line keeps 4.5:1",
      "In forced colors the card, the sections and the active row get real borders",
    ],
    motion: [
      "A source found after the card mounts and a new citation on a section appear with the kit appear motion: 150ms in Default, a soft 380ms rise in Modern",
      "The tint of the source being read and of the section being written changes in 150ms",
      "Footer numbers and word counts swap in 160ms when they change",
      "Modern: the wire glides to the new pair of source and section in 320ms",
      "The list scrolls by whole rows to keep the source being read in view, so no row is cut at the top; smoothly unless reduced motion is on",
      "Only one ring turns – on the source being read; the mark of the section being written stands still, and nothing spins once the run stops",
      "With `prefers-reduced-motion` every movement is off and the ring stands",
    ],
    responsive: [
      "Default: a bordered card with quiet section boxes and neutral highlights, like the other kit cards; hover, the source being read and the source whose card is open get three distinct fills, the open one also an edge. Modern: a raised card on the tool surface, a model chip, sources on white tiles, the reading row and the writing section tinted with the accent, a thin accent wire between them, raised section cards with soft green checks once written, an accent ring in the footer, and a soft amber wash on the quoted words in the source card",
      "Fills its container; at 560px and wider sources and report sit side by side and the source list is as tall as the report, never shorter than `rows` rows",
      "Below 560px the report goes under the sources, the source list shows `rows` and a half rows and scrolls, the wire hides, section word counts hide so titles keep their room, and footer counters keep only their icons",
      "Below 360px the model chip hides",
      "On touch screens source rows are 40px tall and Dig deeper is always visible with a 40px target",
      "Modern hides the elapsed time once the run is done, as the finished card leads with Open report",
      "A list that has more rows below fades out at its foot",
    ],
    notesForAi: [
      "Feed real events: append a source when the agent finds it, set its status to `reading` while it is fetched and `read`, `skipped` or `failed` after; keep ids stable – sections cite sources by id",
      "Only one source should be `reading` and one section `writing` at a time; the wire and the live announcement follow them",
      "Put the words written so far into `words` and set `summary` when a section is done; `cites` lists source ids in the order they were cited",
      "Pass `startedAt` (and `endedAt` once the run ends) as timestamps; the card counts the time itself, so there is no timer to drive",
      "Wire `onStop` to cancelling the run and then set `status` to `stopped`; `onOpen` opens the finished report; `onDeeper(sectionId)` asks the agent for more on one section",
      "Give each source an `icon` (a site logo or an icon from your set) so the tiles and citations read at a glance; without it a globe is shown",
      "Control the source card with `openSource` and `onOpenSourceChange` when another part of the screen should open it; a card opened from code does not take focus, only one opened from its row does",
      "Translate with `labels`; `labels.formatNumber` formats every count",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ResearchProgress",
      description:
        "Modern: the header is 44px high with the agent row centred, like the headers of RecommendationCard, DecisionInbox and AgentCommentThread (was 42px with no bottom padding); the columns start 6px below it. Default unchanged",
    },
    {
      name: "ResearchProgress",
      description:
        "Modern: the card takes the panel radius of the other agent cards (`--ae-tool-radius`, 10px instead of 14px), report sections the well radius (`--ae-field-radius`), source rows the row radius (`--ae-row-radius`), and the header and footer start at the 16px inset the other cards use. Default fix: the card was the only agent card painted on the page background (`--ae-bg`); it now uses the card surface `--ae-tool-bg` like RecommendationCard, DecisionInbox and the rest, which also recolours the ring around cite tiles and the wire ports to match",
    },
    {
      name: "ResearchProgress",
      description:
        "New component: a deep research run as one card – agent and model, elapsed time and Stop; the sources the agent finds with their state and a card with the quoted passage and the sections that cite it; the report section by section with state, word count, summary and citation logos; footer counters for sources, citations and words and a ring of written sections that turns into Open report when the run is done. Planning, stopped, failed, empty and narrow states, arrow-key navigation through sources, a polite live region, and a Modern look that follows the affectUI deep research card, with a wire from the source being read to the section being written",
    },
  ],
  components: ["ResearchProgress"],
};

export const heights: UnitHeights = {
  "research-progress": "clamp(656px, calc(656px + (760px - 100vw) * 1000), 900px)",
  "ResearchProgress/reading": "clamp(620px, calc(620px + (760px - 100vw) * 1000), 848px)",
  "ResearchProgress/finished": "clamp(620px, calc(620px + (760px - 100vw) * 1000), 864px)",
  "ResearchProgress/planning": "clamp(413px, calc(413px + (760px - 100vw) * 1000), 557px)",
  "ResearchProgress/stopped": "clamp(620px, calc(620px + (760px - 100vw) * 1000), 836px)",
  "ResearchProgress/error": "clamp(676px, calc(676px + (760px - 100vw) * 1000), 948px)",
  "ResearchProgress/long": "clamp(551px, calc(551px + (760px - 100vw) * 1000), 875px)",
  "ResearchProgress/narrow": "848px",
};
