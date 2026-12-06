import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'ChatDropZone',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { AgentChat, ChatDropZone, useFileIntake } from "@sinups/ai-kit";

export function Example({ upload }: { upload: (files: File[]) => void }) {
  const intake = useFileIntake({ accept: ["image/*", ".pdf"], maxFiles: 5, onFiles: upload });
  return (
    <ChatDropZone onFiles={intake.onDrop} labels={{ hint: "Images and PDF · up to 5 files" }}>
      <AgentChat
        messages={messages}
        status={status}
        onSend={send}
        onStop={stop}
        attachments={{ onAttach: intake.open, onPaste: intake.onPaste }}
        inputBarProps={{ leftActions: intake.input }}
      />
    </ChatDropZone>
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Wrap the whole chat so files dropped anywhere on it are taken, not only on the composer. While files are dragged over it, an overlay covers the chat with an upload icon, `labels.drop` and, when set, `labels.hint` (what files are accepted), and screen readers hear `labels.drop` once. Moving between child elements does not flicker the overlay, and dragging text or links is ignored. Pass `onFiles`, usually `onDrop` of `useFileIntake`, so the same `accept`, `maxFiles` and `maxFileSize` apply to picked, pasted and dropped files; or give the zone its own `policy` and `onReject`. With `disabled` the overlay never shows and a dropped file is refused, so the browser does not open it in place of the chat; a drop target inside the zone that accepts the drag itself still gets it. The overlay already marks the drop, so do not also pass `attachments.isDragOver` to the composer inside it; the function form of `children` gets `isDragOver` for layouts that draw their own highlight instead of the overlay. Dropping is never the only way in: keep the attach button. The kit does not upload; that stays with the host.\n\n' +
          'In Default the overlay is a translucent page-colored layer with a dashed outline and a round icon. In Modern the chat underneath fades out and the overlay is transparent, so it sits 8px inside the chat edge directly on the host surface tinted with the accent, with a dashed accent outline, the tool radius (`--ae-tool-radius`, follows the provider radius), the icon on a small raised tile in the accent color, centered lines, and it fades in over 200ms. The chat is hidden only visually: drop targets inside the zone keep receiving files.',
      },
      {
        type: 'example',
        title: 'Drop, pick or paste through one policy',
        previewId: 'ChatDropZone/basic',
        code: `<ChatDropZone onFiles={intake.onDrop} disabled={busy}>
  {({ isDragOver }) => (
    <InputBar
      onAttach={intake.open}
      onPaste={intake.onPaste}
      leftActions={intake.input}
      isDragOver={isDragOver}
      attachedFiles={files}
      {...composer}
    />
  )}
</ChatDropZone>`,
      },
      {
        type: 'example',
        title: 'While files are dragged over, with a hint',
        previewId: 'ChatDropZone/over',
        code: `<ChatDropZone
  onFiles={intake.onDrop}
  labels={{ hint: "Images, PDF and text · up to 4 files" }}
>
  {chat}
</ChatDropZone>`,
      },
    ],
  },
  {
    name: 'PromptHistorySearch',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

import { useState } from "react";
import { Button } from "@mantine/core";
import { PromptHistorySearch } from "@sinups/ai-kit";

export function Example({ history, setDraft }: { history: string[]; setDraft: (value: string) => void }) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Button variant="default" onClick={() => setOpened(true)}>
        Search prompts
      </Button>
      <PromptHistorySearch
        opened={opened}
        onClose={() => setOpened(false)}
        history={history}
        onSelect={setDraft}
      />
    </>
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'A fuzzy search dialog over prompts the user already sent. Pass `history` oldest first; the dialog lists unique prompts newest first, skips empty ones, shows the first line of each (cut at 160 characters) and marks multi-line prompts with a line count. Typing filters by the whole prompt, not only the first line, and highlights matched characters. Picking a prompt calls `onSelect` with the full text and closes the dialog. With no history the list says `labels.noHistory`; a query without matches says `labels.empty`. The dialog is named by `labels.title`. It is built on CommandPalette, so it looks like it in both looks and goes full screen on phones; `modalProps` reaches the Mantine `Modal`. InputBar already includes it: pass `history` to InputBar and Mod+R opens this dialog, while ArrowUp and ArrowDown browse history inline. Use `historySearchHotkey` to change or disable the hotkey, or `onHistorySearch` to open your own dialog. Related helpers for custom composers: `navigatePromptHistory`, `canBrowseOlder`, `canBrowseNewer`, `getSearchablePrompts`.',
      },
      {
        type: 'example',
        title: 'Dialog',
        previewId: 'PromptHistorySearch/basic',
        code: `<PromptHistorySearch
  opened={opened}
  onClose={close}
  history={history}
  onSelect={setDraft}
/>`,
      },
      {
        type: 'example',
        title: 'No history yet',
        previewId: 'PromptHistorySearch/empty',
        code: `<PromptHistorySearch
  opened={opened}
  onClose={close}
  history={[]}
  onSelect={setDraft}
  labels={{ noHistory: "No prompts sent yet" }}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ChatDropZone: {
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Passes through: the zone takes no focus and the overlay is `aria-hidden`, so keyboard users attach with `AttachmentButton`',
      },
    ],
    whenToUse: [
      'Taking files dropped anywhere on the chat, not only on the composer',
      'Filtering dropped files by type, size and count with one `policy`',
    ],
    whenNotToUse: [
      'Opening the file dialog – use `AttachmentButton` with `useFileIntake`',
      'Highlighting only the composer field – pass `isDragOver` to `InputBar`',
      'A standalone upload area with a file list and progress – the kit has no such component; build it from `FileAttachment` chips',
    ],
    accessibility: [
      'While files are dragged over it, `labels.drop` is announced through a polite live region',
      'The visual overlay is `aria-hidden`, so it adds nothing to the reading order',
      'Dragging is mouse-only – keep an attach button for keyboard and touch users',
      'With `disabled` a dropped file is refused (`dropEffect: none`) instead of being opened by the browser',
    ],
    motion: [
      'Default: the overlay appears and disappears at once',
      'Modern: the overlay fades in over 200ms on the kit curve and disappears at once; under `prefers-reduced-motion` it appears at once',
    ],
    responsive: [
      'Wraps the chat in a flex column; the overlay covers the whole wrapped area (8px inside its edge in Modern)',
      'The overlay content is centered and wraps on narrow chats; in Default wrapped lines start-align, in Modern each line is centered',
      'Colors and radius follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      'Pass `useFileIntake().onDrop` or your own handler to `onFiles`; only accepted files reach it',
      '`policy` takes `accept`, `maxFiles`, `maxFileSize` and `current`; rejected files go to `onReject` with a reason',
      'Put the accepted types in `labels.hint`, for example `Images and PDF · up to 5 files`',
      'Set `disabled` while the chat cannot take files (no upload target, read-only session); drops are then refused, not lost to the browser',
      'Pass a function as `children` to get `isDragOver` and forward it to `InputBar`',
    ],
  },
  PromptHistorySearch: {
    accessibility: [
      'The dialog is named by `labels.title` (`Prompt history`)',
      'The search field is a `combobox` with `aria-activedescendant` pointing at the highlighted option',
      'Results are a `listbox` labeled by `labels.results`; matched characters are marked',
      'Multi-line prompts say how many lines they have in their description',
    ],
    notesForAi: [
      '`history` is oldest first, like in `InputBar`; the dialog lists it newest first and drops duplicates and empty prompts',
      '`onSelect` gets the full prompt text; put it into the composer and move the caret to the end',
      'Translate all labels together: `search`, `results`, `empty`, `noHistory`, `title`, `close` and `lines` (keep `{lines}` in it)',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'ChatDropZone',
      description:
        'Modern look: the chat under the drop overlay is hidden and the transparent overlay sits 8px inside it directly on the host surface tinted with the accent (no nested card when the host is not `--ae-bg`), centers wrapped lines, with a dashed accent outline, the tool radius (`--ae-tool-radius`, follows the provider radius), the upload icon on a raised tile in the accent color, 12px between the icon and the text, and a 200ms fade-in that reduced motion turns off. In both looks a file dropped on a disabled zone is refused instead of being opened by the browser',
    },
    {
      name: 'PromptHistorySearch',
      description:
        'Fix: The dialog is named `Prompt history` instead of `Command palette`; an empty history says `No prompts sent yet` instead of `No matching prompts`. New labels `title`, `close` and `noHistory`, new prop `modalProps`',
    },
  ],
  components: ['ChatDropZone', 'PromptHistorySearch'],
};

export const heights: UnitHeights = {};
