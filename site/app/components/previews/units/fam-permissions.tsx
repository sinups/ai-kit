"use client";

import { useState, type ReactNode } from "react";
import { SegmentedControl } from "@mantine/core";
import {
  HooksPanel,
  PermissionModeSelector,
  PermissionRulesPanel,
  type PermissionMode,
} from "@sinups/ai-kit";
import { noop, PreviewControls, WideFrame } from "@/app/components/previews/frames";

type PanelState = "loading" | "error" | "empty";

const STATES = [
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
  { value: "empty", label: "Empty" },
];

function StateSwitch({ value, onChange }: { value: PanelState; onChange: (value: PanelState) => void }) {
  return (
    <PreviewControls justify="flex-start">
      <SegmentedControl
        size="xs"
        data={STATES}
        value={value}
        onChange={(next) => onChange(next as PanelState)}
        aria-label="Panel state"
      />
    </PreviewControls>
  );
}

function RulesStatesPreview() {
  const [state, setState] = useState<PanelState>("loading");
  return (
    <div className="flex w-full flex-col gap-3">
      <StateSwitch value={state} onChange={setState} />
      <WideFrame>
        <div className="p-3">
          <PermissionRulesPanel
            rules={[]}
            denials={[]}
            loading={state === "loading"}
            error={state === "error" ? "Could not read .agent/settings.json" : undefined}
            onRetry={noop}
            onSaveRule={noop}
          />
        </div>
      </WideFrame>
    </div>
  );
}

function HooksStatesPreview() {
  const [state, setState] = useState<PanelState>("loading");
  return (
    <div className="flex w-full flex-col gap-3">
      <StateSwitch value={state} onChange={setState} />
      <WideFrame>
        <div className="p-3">
          <HooksPanel
            hooks={[]}
            loading={state === "loading"}
            error={state === "error" ? "Could not read the hooks settings" : undefined}
            onRetry={noop}
            onSave={noop}
          />
        </div>
      </WideFrame>
    </div>
  );
}

function ModeSelectorPreview({ initial }: { initial: PermissionMode }) {
  const [mode, setMode] = useState<PermissionMode>(initial);
  return (
    <WideFrame>
      <div className="p-4">
        <PermissionModeSelector value={mode} onChange={setMode} />
      </div>
    </WideFrame>
  );
}

export function renderFamPermissionsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "PermissionRulesPanel/states":
      return <RulesStatesPreview />;
    case "HooksPanel/states":
      return <HooksStatesPreview />;
    case "PermissionModeSelector":
      return <ModeSelectorPreview initial="default" />;
    case "PermissionModeSelector/bypass":
      return <ModeSelectorPreview initial="bypass" />;
    default:
      return undefined;
  }
}
