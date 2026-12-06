"use client";

import { useState, type ReactNode } from "react";
import { SkillPicker, SkillsSettingsPanel, type Skill } from "@sinups/ai-kit";
import { NarrowFrame, WideFrame } from "@/app/components/previews/frames";

export const SKILLS: Skill[] = [
  {
    id: "pdf",
    name: "pdf",
    description: "Extract text and tables from PDF files, fill PDF forms and merge documents.",
    source: "builtin",
    enabled: true,
    version: "1.4.0",
    tags: ["documents", "forms"],
    path: "~/.agent/skills/pdf/SKILL.md",
    allowedTools: ["Read", "Bash"],
    updatedAt: "2026-08-30T10:00:00Z",
    usageCount: 128,
    content: "# PDF processing\n\nUse `pdftotext` for plain extraction and `pdfplumber` for tables.",
  },
  {
    id: "code-review",
    name: "code-review",
    description: "Review a diff for correctness, security and style issues before a pull request is opened.",
    source: "project",
    enabled: true,
    version: "0.3.1",
    tags: ["git", "quality"],
    path: ".agent/skills/code-review/SKILL.md",
    allowedTools: ["Read", "Grep", "Glob"],
    updatedAt: "2026-09-12T08:30:00Z",
    usageCount: 42,
    content: "# Code review\n\nRead the diff first, then open each touched file around the change.",
  },
  {
    id: "release-notes",
    name: "release-notes",
    description: "Draft release notes from merged pull requests grouped by area.",
    source: "user",
    enabled: false,
    tags: ["git", "writing"],
    allowedTools: ["Bash"],
    updatedAt: "2026-07-02T15:00:00Z",
    usageCount: 5,
    content: "# Release notes\n\nUse `gh pr list --state merged` and group by label.",
  },
];

function UncontrolledPanelPreview() {
  const [skills, setSkills] = useState(SKILLS);
  return (
    <WideFrame height={560}>
      <SkillsSettingsPanel
        skills={skills}
        defaultSelectedId="code-review"
        locale="de-DE"
        catalogVariant="grid"
        onToggle={(skill, enabled) =>
          setSkills((prev) => prev.map((item) => (item.id === skill.id ? { ...item, enabled } : item)))
        }
        style={{ height: "100%" }}
      />
    </WideFrame>
  );
}

function DisabledPickerPreview() {
  return (
    <NarrowFrame className="p-4">
      <SkillPicker
        skills={SKILLS}
        value={["code-review", "pdf"]}
        onChange={() => {}}
        label="Skills"
        description="Set by the workspace policy"
        disabled
      />
    </NarrowFrame>
  );
}

export function renderFamAgentsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "SkillsSettingsPanel/uncontrolled":
      return <UncontrolledPanelPreview />;
    case "SkillPicker/disabled":
      return <DisabledPickerPreview />;
    default:
      return undefined;
  }
}
