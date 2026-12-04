"use client";

import { useState, type ReactNode } from "react";
import { SegmentedControl, Stack, Text } from "@mantine/core";
import { KeyValueEditor, headerKeyValidator, type KeyValuePair } from "@sinups/ai-kit";
import { PreviewControls } from "@/app/components/previews/frames";

type KeyValueState = "empty" | "invalid" | "full" | "disabled";

const INVALID: KeyValuePair[] = [
  { id: "s-1", key: "Content-Type", value: "application/json" },
  { id: "s-2", key: "X Trace", value: "1" },
  { id: "s-3", key: "Content-Type", value: "text/plain" },
  { id: "s-4", key: "", value: "orphan value" },
];

const FULL: KeyValuePair[] = [
  { id: "f-1", key: "Authorization", value: "Bearer sk-live-123", secret: true },
  { id: "f-2", key: "Accept", value: "application/json" },
];

const STATE_PAIRS: Record<KeyValueState, KeyValuePair[]> = {
  empty: [],
  invalid: INVALID,
  full: FULL,
  disabled: FULL,
};

const STATE_NOTES: Record<KeyValueState, string> = {
  empty: "No rows yet: only the add action is shown.",
  invalid: "Invalid header name, a duplicate and a value without a key.",
  full: "maxRows reached: the add action is disabled.",
  disabled: "disabled: every field and button is off.",
};

function KeyValueStatesPreview() {
  const [state, setState] = useState<KeyValueState>("invalid");
  const [pairs, setPairs] = useState<Record<KeyValueState, KeyValuePair[]>>(STATE_PAIRS);

  return (
    <Stack gap={0}>
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          value={state}
          onChange={(value) => setState(value as KeyValueState)}
          data={[
            { value: "empty", label: "Empty" },
            { value: "invalid", label: "Errors" },
            { value: "full", label: "Limit" },
            { value: "disabled", label: "Disabled" },
          ]}
        />
      </PreviewControls>
      <Stack gap="xs" mt="md" mx="auto" w="100%" maw={420}>
        <Text size="xs" c="dimmed">
          {STATE_NOTES[state]}
        </Text>
        <KeyValueEditor
          key={state}
          value={pairs[state]}
          onChange={(next) => setPairs((prev) => ({ ...prev, [state]: next }))}
          keyPlaceholder="Header"
          addLabel="Add header"
          validateKey={headerKeyValidator}
          allowSecrets
          maxRows={state === "full" ? 2 : undefined}
          disabled={state === "disabled"}
        />
      </Stack>
    </Stack>
  );
}

export function renderFamPrimitivesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "KeyValueEditor/states":
      return <KeyValueStatesPreview />;
    default:
      return undefined;
  }
}
