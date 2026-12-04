"use client";

import { useState, type ReactNode } from "react";
import { Button, Group } from "@mantine/core";
import { IconFolder, IconPlug } from "@tabler/icons-react";
import { InputBar } from "@sinups/ai-kit";
import { noop } from "@/app/components/previews/frames";

const LONG_DRAFT =
  "Refactor the billing module so that every invoice is recalculated when a plan changes, keep the audit log intact, add tests for proration, and write a short migration note for the support team that explains what customers will see on their next statement and why the totals may differ. Then open a pull request against the release branch and ask the billing team for a review.";

function Bottom({ children }: { children: ReactNode }) {
  return <div className="flex h-full w-full flex-col justify-end gap-3">{children}</div>;
}

function LongPreview() {
  const [draft, setDraft] = useState(LONG_DRAFT);
  return (
    <Bottom>
      <InputBar
        value={draft}
        onChange={setDraft}
        status="ready"
        onSend={() => setDraft("")}
        onStop={noop}
        onAttach={noop}
      />
    </Bottom>
  );
}

function FooterPreview() {
  return (
    <Bottom>
      <InputBar
        status="ready"
        onSend={noop}
        onStop={noop}
        onAttach={noop}
        footer={
          <Group gap={4} wrap="nowrap" miw={0}>
            <Button
              variant="subtle"
              color="gray"
              size="compact-sm"
              c="inherit"
              fw={400}
              leftSection={<IconFolder size={14} />}
            >
              Work in a folder
            </Button>
            <Button
              variant="subtle"
              color="gray"
              size="compact-sm"
              c="inherit"
              fw={400}
              leftSection={<IconPlug size={14} />}
            >
              Connect apps
            </Button>
          </Group>
        }
      />
    </Bottom>
  );
}

export function renderInputBarPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "InputBar/running":
      return (
        <Bottom>
          <InputBar status="streaming" onSend={noop} onStop={noop} onAttach={noop} />
        </Bottom>
      );
    case "InputBar/long":
      return <LongPreview />;
    case "InputBar/upload-error":
      return (
        <Bottom>
          <InputBar
            status="ready"
            onSend={noop}
            onStop={noop}
            onAttach={noop}
            attachedFiles={[
              {
                id: "report",
                filename: "quarterly-report.pdf",
                size: 482000,
                status: "error",
                error: "Upload failed",
              },
            ]}
            onRetryFile={noop}
            onRemoveFile={noop}
          />
        </Bottom>
      );
    case "InputBar/disabled":
      return (
        <Bottom>
          <InputBar
            disabled
            placeholder="Sign in to send messages"
            status="ready"
            onSend={noop}
            onStop={noop}
            onAttach={noop}
          />
        </Bottom>
      );
    case "InputBar/footer":
      return <FooterPreview />;
    default:
      return undefined;
  }
}
