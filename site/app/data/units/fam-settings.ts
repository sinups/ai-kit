import type { ComponentDoc, ComponentExampleBlock } from '@/app/data/component-docs';
import { CONFIG_EXTRA_COMPONENT_DOCS } from '@/app/data/component-docs-config';
import { HELP_COMPONENT_DOCS } from '@/app/data/component-docs-sessions';
import { SETTINGS_COMPONENT_DOCS } from '@/app/data/component-docs-workspace';
import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

function withExample(
  base: ComponentDoc[],
  name: string,
  ...examples: ComponentExampleBlock[]
): ComponentDoc[] {
  const doc = base.find((item) => item.name === name);
  return doc ? [{ ...doc, blocks: [...(doc.blocks ?? []), ...examples] }] : [];
}

const MEMORY_STATES_CODE = `<>
  <MemoryPanel files={[]} loading style={{ height: 300 }} />
  <MemoryPanel
    files={[]}
    error="Could not read ~/.agent/AGENTS.md: permission denied"
    onRetry={reload}
    onCreate={createFile}
    style={{ height: 300 }}
  />
  <MemoryPanel files={[]} onCreate={createFile} style={{ height: 300 }} />
</>`;

const MEMORY_FACTS_USAGE =
  ' Facts mode: pass `facts` (an array of `MemoryFact`: `id`, `text`, optional `source`, `createdAt`, `category`, `paused`) instead of `files` and the panel lists remembered sentences, one per row, with "source · date" under each (`From chat · Sep 28`; the year shows only for other years). Facts are grouped under their `category` and, with two or more categories, filtered by tabs with counts (All, Preferences, Work…); with one category selected the list drops its group heading, since the tab already names it; a fact without a category goes under `labels.facts.otherCategory` when others have one. A paused fact shows its sentence in the muted text color, which keeps 4.5:1, and a Paused badge. Every callback adds one capability and returns an optional promise: `onAddFact(text)` shows a New memory row that opens an inline editor; `onEditFact(fact, text)` makes rows open the same editor with the sentence; `onForgetFact(fact)` adds Forget to the row menu; `onRestoreFact(fact, index)` adds a "Forgot … Undo" strip after a forget and gets the position the fact had in `facts`, so you can put it back in place; `onPauseFact(fact, paused)` adds Pause and Resume. The host owns `facts`: add, change, remove or restore the fact when the promise resolves. A rejection keeps the editor open and shows the message. `loading`, `error` with `onRetry` and an empty `facts` work as in files mode. Labels of this mode are in `labels.facts` (defaults in `DEFAULT_MEMORY_PANEL_FACTS_LABELS`). Helpers: `formatMemoryFactMeta`, `formatMemoryFactDate`, `getMemoryFactCategories`, `matchesMemoryFactQuery`.';

const MEMORY_FACTS_CODE = `import { useState } from 'react';
import { Badge, Divider, Group, Paper, Stack, Switch, Text } from '@mantine/core';
import { MemoryPanel, type MemoryFact } from '@sinups/ai-kit';

export function MemoryFacts({
  initialFacts,
  remember,
  update,
  forget,
  restore,
}: {
  initialFacts: MemoryFact[];
  remember: (text: string) => Promise<MemoryFact>;
  update: (fact: MemoryFact, text: string) => Promise<void>;
  forget: (fact: MemoryFact) => Promise<void>;
  restore: (fact: MemoryFact) => Promise<void>;
}) {
  const [facts, setFacts] = useState(initialFacts);
  const [enabled, setEnabled] = useState(true);
  return (
    <Paper variant="card" w={400} maw="100%">
      <Group justify="space-between" wrap="nowrap" p="md" pb="xs">
        <Group gap={8}>
          <Text component="h2" fw={500}>Memory</Text>
          <Badge variant="light" color="gray" size="sm" circle>{facts.length}</Badge>
        </Group>
        <Switch
          label="Use memory"
          labelPosition="left"
          checked={enabled}
          onChange={(event) => setEnabled(event.currentTarget.checked)}
        />
      </Group>
      <Divider />
      <MemoryPanel
        facts={facts}
        style={{ height: 420 }}
        onAddFact={async (text) => {
          const fact = await remember(text);
          setFacts((items) => [...items, fact]);
        }}
        onEditFact={async (fact, text) => {
          await update(fact, text);
          setFacts((items) => items.map((item) => (item.id === fact.id ? { ...item, text } : item)));
        }}
        onForgetFact={async (fact) => {
          await forget(fact);
          setFacts((items) => items.filter((item) => item.id !== fact.id));
        }}
        onRestoreFact={async (fact, index) => {
          await restore(fact);
          setFacts((items) => [...items.slice(0, index), fact, ...items.slice(index)]);
        }}
        onPauseFact={(fact, paused) =>
          setFacts((items) => items.map((item) => (item.id === fact.id ? { ...item, paused } : item)))
        }
      />
    </Paper>
  );
}`;

function withMemoryStatesCode(base: ComponentDoc[]): ComponentDoc[] {
  return base.map((doc) =>
    doc.name === 'MemoryPanel'
      ? {
          ...doc,
          blocks: doc.blocks?.map((block) =>
            block.type === 'example' && block.previewId === 'MemoryPanel/states'
              ? { ...block, code: MEMORY_STATES_CODE }
              : block.type === 'usage'
                ? { ...block, content: `${block.content}${MEMORY_FACTS_USAGE}` }
                : block
          ),
        }
      : doc
  );
}

export const docs: UnitDocs = [
  ...withExample(
    HELP_COMPONENT_DOCS,
    'CommandsHelp',
    {
      type: 'example',
      title: 'Without groups',
      previewId: 'CommandsHelp/states',
      code: `<CommandsHelp commands={commands} onCommandSelect={insertCommand} />`,
    },
    {
      type: 'example',
      title: 'Empty',
      previewId: 'CommandsHelp/empty',
      code: `<CommandsHelp
  commands={[]}
  labels={{ noResults: "No commands yet", noResultsDescription: "Connect a server to add some" }}
/>`,
    }
  ),
  ...withExample(withMemoryStatesCode(CONFIG_EXTRA_COMPONENT_DOCS), 'MemoryPanel', {
    type: 'example',
    title: 'Facts: remembered sentences to add, edit, pause and forget',
    previewId: 'MemoryPanel/facts',
    code: MEMORY_FACTS_CODE,
  }, {
    type: 'example',
    title: 'Memory card: a switch, scope tabs and a count',
    previewId: 'MemoryPanel/card',
    code: `import { useState } from 'react';
import { Badge, Box, Divider, Group, Paper, SegmentedControl, Stack, Switch, Text } from '@mantine/core';
import {
  MEMORY_SCOPE_LABELS,
  MEMORY_SCOPE_ORDER,
  MemoryPanel,
  type MemoryFile,
  type MemoryScope,
} from '@sinups/ai-kit';

export function MemoryCard({
  files,
  enabled,
  onEnabledChange,
  save,
}: {
  files: MemoryFile[];
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  save: (file: MemoryFile, content: string) => Promise<void>;
}) {
  const [scope, setScope] = useState<'all' | MemoryScope>('all');
  const shown = scope === 'all' ? files : files.filter((file) => file.scope === scope);
  const count = (value: 'all' | MemoryScope) =>
    value === 'all' ? files.length : files.filter((file) => file.scope === value).length;
  return (
    <Paper variant="card" w={440} maw="100%">
      <Stack gap="sm" p="md">
        <Group justify="space-between" wrap="nowrap">
          <Group gap={8}>
            <Text component="h2" fw={500}>Memory</Text>
            <Badge variant="light" color="gray" size="sm" circle>{files.length}</Badge>
          </Group>
          <Switch
            label="Use memory"
            labelPosition="left"
            checked={enabled}
            onChange={(event) => onEnabledChange(event.currentTarget.checked)}
          />
        </Group>
        <SegmentedControl
          size="xs"
          value={scope}
          onChange={(value) => setScope(value as 'all' | MemoryScope)}
          data={[
            { value: 'all', label: \`All \${count('all')}\` },
            ...MEMORY_SCOPE_ORDER.map((value) => ({
              value,
              label: \`\${MEMORY_SCOPE_LABELS[value]} \${count(value)}\`,
            })),
          ]}
        />
      </Stack>
      <Divider />
      <Box h={440}>
        <MemoryPanel files={shown} onSave={save} style={{ height: '100%' }} />
      </Box>
      <Divider />
      <Text size="xs" c="dimmed" px="md" py="sm">{files.length} files</Text>
    </Paper>
  );
}`,
  }),
  ...withExample(
    CONFIG_EXTRA_COMPONENT_DOCS,
    'MemoryFileDetail',
    {
      type: 'example',
      title: 'Editing: change the text and save to see a failed save',
      previewId: 'MemoryFileDetail/states',
      code: `<MemoryFileDetail
  file={file}
  editing={editing}
  onEdit={() => setEditing(true)}
  onCancelEdit={() => setEditing(false)}
  onSave={async () => {
    throw new Error("AGENTS.md is read-only on this machine");
  }}
  onSaved={() => setEditing(false)}
/>`,
    },
    {
      type: 'example',
      title: 'An empty file',
      previewId: 'MemoryFileDetail/empty',
      code: `<MemoryFileDetail file={{ ...file, content: "" }} onOpenLocation={reveal} />`,
    }
  ),
  ...withExample(SETTINGS_COMPONENT_DOCS, 'OutputStylePicker', {
    type: 'example',
    title: 'Disabled while a session runs',
    previewId: 'OutputStylePicker/disabled',
    code: `<OutputStylePicker
  styles={outputStyles}
  value="explanatory"
  onChange={setStyle}
  label="Output style"
  description="Applies from the next session"
  disabled
/>`,
  }),
  ...withExample(SETTINGS_COMPONENT_DOCS, 'StatusPanel', {
    type: 'example',
    title: 'Nothing connected; press Run doctor to see a failed action',
    previewId: 'StatusPanel/states',
    code: `<StatusPanel
  version="2.1.4"
  model="Qwen 2.5 Coder 32B"
  mcpServers={[]}
  memoryFiles={[]}
  actions={[
    {
      label: "Run doctor",
      onClick: async () => {
        throw new Error("Doctor could not reach the MCP registry");
      },
    },
  ]}
/>`,
  }),
];

const KIT_THEME =
  'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark';

export const guides: UnitGuides = {
  CommandsHelp: {
    accessibility: [
      'The search field is labelled and has a labelled clear button; clearing the search returns focus to the field',
      'Each group is a `role="group"` named after the group',
      'With `onCommandSelect` commands are real buttons; without it they are plain text',
      'The tab names carry the number of items, such as "Commands (8)"; the Modern look shows the number without brackets',
    ],
    responsive: [
      'Fills its container; descriptions wrap and shortcut hints stay on the right',
      'In the Modern look group titles are small uppercase labels, commands are plain monospace text without a chip, the description sits under the command at 12px and the shortcut hint takes its own column on the right; on touch screens the hints are hidden because there is no keyboard to press them on',
      KIT_THEME,
    ],
  },
  MemoryPanel: {
    whenToUse: [
      "A screen for the agent's memory files by scope – user, project, local and agent – with a Markdown preview",
      'Letting people edit memory in place – pass `onSave`',
      'Opening a file from a "Saved to memory" notice – control `selectedId`',
      'A memory card of remembered facts, as in a chat assistant, where people add, correct, pause and forget sentences – pass `facts`',
    ],
    keyboard: [
      { keys: ['Up', 'Down'], action: 'Moves between files or facts' },
      { keys: ['Home', 'End'], action: 'Jumps to the first or last row' },
      { keys: ['Enter', 'Space'], action: 'Opens the focused file; in facts mode with `onEditFact`, opens the fact in the editor' },
      { keys: ['Ctrl', 'Enter'], action: 'In the facts editor: saves (also ⌘ Enter)' },
      { keys: ['Esc'], action: 'Closes the facts editor without saving, or the discard-changes confirmation' },
    ],
    motion: [
      'No motion of its own; the confirmation, menus and the category tabs use Mantine and kit transitions, which switch instantly with `prefers-reduced-motion`',
    ],
    notesForAi: [
      '`facts` switches the panel to facts mode and `files` is then ignored. `MemoryFact` is `id`, `text`, optional `source` (the words before the date, such as `From chat` or `You added`), `createdAt` (ISO), `category` and `paused`',
      'Facts mode does not change `facts` itself: update your array when `onAddFact`, `onEditFact`, `onForgetFact`, `onRestoreFact` or `onPauseFact` resolves. A new fact from `onAddFact` needs its own `id` from your store',
      'Undo appears only with `onRestoreFact(fact, index)`; insert the fact back at `index` (`[...items.slice(0, index), fact, ...items.slice(index)]`), not at the end. The strip disappears on the next add, edit or forget',
      'Pass `now` so the year is hidden for dates of the current year in tests and screenshots',
      'In a memory card like affectUI, put a header with a count `Badge` and a "Use memory" `Switch` above the panel inside `Paper variant="card"` about 400 px wide and give the panel a height',
      '`files` is an array of `MemoryFile` (`id`, `scope`, `path`, `content`, optional `updatedAt`, `agentName`); one file holds many remembered facts as Markdown',
      'Edit appears only with `onSave`; a rejected promise keeps the editor open with the message',
      'New file and Open location appear only with `onCreate` and `onOpenLocation`',
      'Pass `now` in tests so relative update times don\'t change between runs',
      'The panel draws no card and no title. For a memory card like the main preview put it in `Paper variant="card"` about 440 px wide under your own header: a title with a `Badge` count, a `Switch` "Use memory" wired to your memory setting, and a `SegmentedControl` of scopes that filters `files` before you pass them; add a count line under a `Divider`',
      'The panel does not turn memory on or off: keep that setting in your app and stop loading or saving memory when it is off',
      'Give the panel a height (`style={{ height }}` or a sized container): the list scrolls inside it',
      'With a controlled `selectedId`, moving the selection away from the file being edited closes its editor without asking and drops the draft; opening that file again shows it read-only. Ask before you move the selection if the draft matters',
    ],
    accessibility: [
      'Files are a `listbox` labelled by `labels.list` and grouped by scope under labelled headings',
      'Each row\'s actions button names the file, such as "File actions: ~/.agent/AGENTS.md"',
      'Leaving the editor with unsaved changes asks for confirmation in a dialog',
      'Edit moves focus into the editor; Save and Cancel return it to Edit',
      'In facts mode the category tabs are a radio group named by `labels.facts.filter` (`Category`), each tab reads its name and count; the facts are a `listbox` labelled by `labels.facts.list` (`Memories`); each row menu is named by the fact, such as "Memory actions: Likes short answers"; the editor is a `Textarea` named `Memory` that takes focus when it opens; closing an edit returns focus to the edited row, closing a new memory returns it to New memory',
      'A paused fact shows a Paused badge in words, and its sentence takes the muted text color, which keeps 4.5:1 against the panel; the "Forgot … Undo" strip is a polite live region',
    ],
    responsive: [
      "List and detail sit side by side from 720 px of the panel's width (`breakpoint`); below that they stack with a Back button",
      'Give the panel a height through `style` or its container – both panes scroll inside it',
      'In the Modern look New file is the raised create button of the other settings lists (New agent, Add server) and the detail pane uses the Modern `MemoryFileDetail` header',
      'In a card about 440 px wide the panel stays in one pane: the list, then the file with a Back button',
      'In facts mode the panel is one column at any width: the category tabs and the search stay pinned above the list, the list scrolls inside the given height, and New memory, the editor and the Undo strip stay pinned under it; a sentence wraps up to three lines, and the category tabs stay on one line, scroll sideways when they do not fit and fade at the edge that has more tabs behind it',
      KIT_THEME,
    ],
  },
  MemoryFileDetail: {
    accessibility: [
      'The file name is a heading, and the scope is a text badge',
      'The editor is a labelled `Textarea`; Save stays disabled until the content changes',
      'When `editing` turns on, focus moves into the editor; when it turns off, focus returns to Edit unless the person has already moved it elsewhere',
      'A failed save shows an `Alert` with the message under the editor; it is cleared the next time the editor opens',
    ],
    responsive: [
      'Long paths wrap instead of overflowing and the editor grows with its content; a long file name wraps in the Default look and stays on one line with an ellipsis in the Modern look, with the full name in its `title`',
      'In the Modern look the file icon sits in a small framed tile beside a 15px title, the pane has more padding, and headings in the file content are 13px semibold so they never outweigh the 15px file title',
      'When the path is only the file name, as with a project `AGENTS.md`, the Modern look hides the path line instead of repeating the title; the Default look keeps it',
      KIT_THEME,
    ],
    notesForAi: [
      'The host owns edit mode: set `editing`, open it from `onEdit`, close it from `onCancelEdit` and `onSaved`',
      'Each time `editing` turns on, the editor starts again from `file.content` and the previous save error is cleared – no `key` remount needed',
      'Edit is shown only when both `onEdit` and `onSave` are passed',
      'Use `onDirtyChange` to warn before people leave with unsaved changes',
    ],
  },
  OutputStylePicker: {
    responsive: [
      "One column by default, two from 440 px and three from 760 px of the container's width",
      'In the Modern look the cards have more padding and each sample sits in a quiet well with upright text instead of an italic quote with a side rule; on the selected card the well takes the card surface so it stays visible on the tint',
      'With `disabled` the cards fade to 60% opacity and show a not-allowed pointer in both looks; the selected card stays readable',
      KIT_THEME,
    ],
  },
  StatusPanel: {
    responsive: [
      "Labels sit beside values, 160 px wide; below 400 px of the panel's width they stack above them",
      'Long paths wrap instead of overflowing',
      'In the Modern look the title is 15px with a `Divider` under it, rows are separated by the DataList line from the kit theme, actions sit in a 44px footer on the right (52px on touch screens), version and paths are plain monospace text without a chip, and numbers use tabular figures; every row is the same height, and the first line of a list value such as Memory or the context control sits level with its label',
      'The panel has no surface of its own: put it inside a settings page, a card or `SettingsModal`',
      KIT_THEME,
    ],
  },
  AiKitThemeCustomizer: {
    responsive: [
      'Options wrap onto more lines in a narrow container',
      'In the Modern look options are 28px pills with a hairline edge, the selected one is tinted, section labels are 13px regular and the title is 15px',
      'On touch screens options grow to 40px and the Reset button keeps its size but answers taps across a 40px area',
      KIT_THEME,
    ],
  },
  ChatLauncher: {
    motion: [
      'The panel scales and fades from its corner over 200 ms and closes over 150 ms; ease-out by default, the kit curve `--ae-ease` in the Modern look',
      'The button shrinks slightly while pressed and its icon gives way to the close mark over 200 ms. Opening or closing the actions plays a 400 ms press with a small spring by default; in the Modern look it is a 120 ms press to 97% without a spring, and every launcher transition runs on `--ae-ease`',
      'Actions fan out one after another, or all at once with `actionsMotion="together"`; `pulse` and `iconAnimation` add looping effects on the closed button',
      'With `prefers-reduced-motion` the panel, actions, pulse and icon animations switch instantly or stop',
    ],
    responsive: [
      "The panel is `panelWidth` by `panelHeight`, never larger than the viewport, and opens full screen below `fullScreenBreakpoint` (520 px) or when it doesn't fit",
      'In full screen inside a portal the page behind stops scrolling',
      'In the Modern look the panel takes the dialog radius and shadow and a 15px title',
      KIT_THEME,
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "MemoryPanel",
      description:
        "Modern look: New file is the shared create button (`EntityListCreateButton`), raised like New agent and Add server, instead of a quiet text button; `--ae-memory-panel-create-*` are now deprecated aliases of `--ae-entity-list-create-*`. Default is unchanged",
    },
    {
      name: "ModelSettingsPanel",
      description:
        "Modern look: the Usage section is flat like the other sections – UsagePanel no longer draws its own card inside the settings pane (`withSurface` is `false` there unless `usage` sets it). Default is unchanged",
    },
    {
      name: "OutputStylePicker",
      description:
        "Fix in both looks: the selected radio of a choice card follows the kit primary color like a plain `Radio`, through the kit theme. In Modern it is the ink dot (it was the raw Mantine blue); in Default dark it is the darker dark-scheme blue; Default light is unchanged",
    },
    {
      name: "MemoryPanel",
      description:
        "Refactor: the facts list scrolls under its pinned search through the new EntityList `scrollable` and `classNames` instead of styling EntityList's inner markup; looks the same in both looks",
    },
    {
      name: 'CommandsHelp',
      description:
        'Modern look on the affectUI command menu: uppercase group labels, commands as plain monospace text, 12px descriptions, the shortcut in its own column and hidden on touch screens, tab counts without brackets. Clearing the search now returns focus to the search field',
    },
    {
      name: 'MemoryFileDetail',
      description:
        'Modern look: the icon in a framed tile, a 15px title that keeps a long name on one line with an ellipsis, no path line when the path only repeats the name, roomier padding and 13px content headings kept below the title. Edit now moves focus into the editor and Save or Cancel return it to Edit; each time `editing` turns on, the editor starts from the file content and the last save error is cleared, without a remount',
    },
    {
      name: 'MemoryPanel',
      description:
        'Modern look: New file is a quiet text button. The detail pane is no longer remounted when editing starts or ends, so focus returns to Edit after saving. Opening another file no longer asks to discard edits when the edited file has already left `files` or the selection has moved away from it. When a controlled `selectedId` moves away from the file being edited, its editor closes, so clicking that file again opens it instead of doing nothing. New optional facts mode (`facts`, `onAddFact`, `onEditFact`, `onForgetFact`, `onRestoreFact`, `onPauseFact`, `labels.facts`): remembered sentences with source and date, grouped and filtered by category, with an inline editor, Pause and a Forgot … Undo strip. `files` is now optional (`[]` by default); without `facts` nothing changes. Facts mode: the search stays pinned above the scrolling list; a paused sentence takes the muted text color (token `memory-panel-fact-paused-color` replaces `memory-panel-fact-paused-opacity`) so it keeps 4.5:1; `onRestoreFact` also gets the index the fact had, so Undo can put it back in place; one selected category no longer repeats its heading above the list; closing an edit returns focus to the edited row, also without `onAddFact`; the category tabs fade at the edge that has more tabs to scroll to',
    },
    {
      name: 'OutputStylePicker',
      description:
        'Modern look: roomier cards and samples in a quiet well with upright text; the well on the selected card takes the card surface. A disabled picker now fades to 60% opacity with a not-allowed pointer in both looks; before, it looked the same as an enabled one',
    },
    {
      name: 'StatusPanel',
      description:
        'Modern look: a 15px title with a divider under it, DataList lines between rows of even height, the Memory and Context values level with their labels, actions in a 44px footer on the right under a divider, plain monospace version and paths, tabular numbers',
    },
    {
      name: 'AiKitThemeCustomizer',
      description:
        'Modern look: 28px options with a hairline edge and a tinted selected option, 13px section labels and a 15px title. The hairline edge of the options was never drawn before and now shows',
    },
    {
      name: 'ChatLauncher',
      description:
        'Modern look: the panel takes the dialog radius, shadow and the kit easing curve, the button press, icon swap and fades run on the same curve, and opening the actions is a 120 ms press to 97% without overshoot; a 15px title. With `actions`, a click in the middle of the closed button now opens them: the hidden actions no longer sit on top of it and swallow the click',
    },
  ],
  components: [
    'CommandsHelp',
    'MemoryFileDetail',
    'MemoryPanel',
    'OutputStylePicker',
    'StatusPanel',
    'AiKitThemeCustomizer',
    'ChatLauncher',
  ],
};

export const heights: UnitHeights = {
  'CommandsHelp/states': '320px',
  'CommandsHelp/empty': '260px',
  'memory-panel': '700px',
  'MemoryPanel/card': '700px',
  'MemoryPanel/facts': '640px',
  'MemoryPanel/states': 'calc(350px + clamp(0px, calc((768px - 100vw) * 1000), 630px))',
  'MemoryFileDetail/states': '620px',
  'MemoryFileDetail/empty': 'max(290px, calc(490px - 40vw))',
  'StatusPanel/states': '460px',
  'output-style-picker': 'max(520px, calc(770px - 57vw))',
  'OutputStylePicker/disabled': 'max(300px, calc(760px - 40vw))',
  'commands-help': 'max(600px, calc(810px - 40vw))',
  'CommandsHelp/narrow': 'max(600px, calc(810px - 40vw))',
  'ai-kit-theme-customizer': 'max(450px, calc(1010px - 53vw))',
  'AiKitThemeCustomizer/wide': 'max(450px, calc(1010px - 53vw))',
  'AiKitThemeCustomizer/narrow': '570px',
  'chat-launcher': 'max(660px, calc(740px - 20vw))',
};
