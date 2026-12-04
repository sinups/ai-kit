"use client";

import React, { useState } from "react";
import { Group, Stack } from "@mantine/core";
import {
  AgentChat,
  CommandToggles,
  FileAttachment,
  InputBar,
  StarterCategories,
  type CommandToggle,
  type StarterCategory,
} from "@sinups/ai-kit";
import { IconBook2, IconBrush, IconBug, IconCode, IconSearch } from "@tabler/icons-react";
import { ResultBlock, WideFrame, noop } from "./frames";

function UploadStatesPreview() {
  return (
    <Group gap="md" className="w-full">
      <FileAttachment id="1" filename="dataset.csv" status="uploading" progress={64} onCancel={noop} />
      <FileAttachment id="2" filename="recording.m4a" status="uploading" onCancel={noop} />
      <FileAttachment
        id="3"
        filename="archive.zip"
        status="error"
        error="The file is larger than 20 MB"
        onRetry={noop}
        onRemove={noop}
      />
    </Group>
  );
}

const COMMANDS: CommandToggle[] = [
  {
    id: "search",
    label: "Search",
    icon: <IconSearch size={14} />,
    description: "Look things up on the web first",
  },
  { id: "image", label: "Image", icon: <IconBrush size={14} /> },
];

function CommandTogglesPreview() {
  const [command, setCommand] = useState<string | null>("search");
  const [sent, setSent] = useState<string | null>(null);
  return (
    <Stack gap="sm" className="w-full max-w-2xl">
      <InputBar
        status="ready"
        onStop={noop}
        onSend={({ content }) => setSent(command ? `/${command} ${content}` : content)}
        leftActions={<CommandToggles commands={COMMANDS} value={command} onChange={setCommand} />}
        contentWidth="100%"
      />
      <ResultBlock value={sent} />
    </Stack>
  );
}

const CATEGORIES: StarterCategory[] = [
  {
    id: "code",
    label: "Code",
    icon: <IconCode size={14} />,
    starters: [
      { id: "tests", label: "Write tests for a file", value: "Write tests for " },
      { id: "review", label: "Review my branch", value: "Review the changes in my branch." },
    ],
  },
  {
    id: "bugs",
    label: "Bugs",
    icon: <IconBug size={14} />,
    starters: [{ id: "flaky", label: "Find a flaky test", value: "Find why this test is flaky: " }],
  },
  {
    id: "docs",
    label: "Docs",
    icon: <IconBook2 size={14} />,
    starters: [{ id: "readme", label: "Draft a README" }],
  },
];

function StarterCategoriesPreview() {
  const [draft, setDraft] = useState("");
  return (
    <WideFrame height={420}>
      <AgentChat
        messages={[]}
        status="ready"
        onSend={noop}
        onStop={noop}
        draft={draft}
        onDraftChange={setDraft}
        contentWidth="100%"
        emptyState={{
          layout: "center",
          title: "What are we working on?",
          content: (
            <StarterCategories
              categories={CATEGORIES}
              onSelect={(item) => setDraft(item.value ?? item.label)}
            />
          ),
        }}
      />
    </WideFrame>
  );
}

export function renderComposerPreview(previewId: string): React.ReactNode | undefined {
  switch (previewId) {
    case "FileAttachment/uploads":
      return <UploadStatesPreview />;
    case "CommandToggles":
    case "CommandToggles/basic":
      return <CommandTogglesPreview />;
    case "StarterCategories":
    case "StarterCategories/basic":
      return <StarterCategoriesPreview />;
    default:
      return undefined;
  }
}
