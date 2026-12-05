import type { ReactNode } from "react";
import { renderEntityListPreview } from "@/app/components/previews/units/entity-list";
import { renderStatusBadgePreview } from "@/app/components/previews/units/status-badge";
import { renderShortcutHintPreview } from "@/app/components/previews/units/shortcut-hint";
import { renderSpinnerPreview } from "@/app/components/previews/units/spinner";
import { renderTasksListPreview } from "@/app/components/previews/units/tasks-list";
import { renderTaskDetailPreview } from "@/app/components/previews/units/task-detail";
import { renderTaskStatusPillPreview } from "@/app/components/previews/units/task-status-pill";
import { renderAgentTreePreview } from "@/app/components/previews/units/agent-tree";
import { renderAgentMessagePreview } from "@/app/components/previews/units/agent-message";
import { renderMcpServerListPreview } from "@/app/components/previews/units/mcp-server-list";
import { renderUsagePanelPreview } from "@/app/components/previews/units/usage-panel";
import { renderToolApprovalPreview } from "@/app/components/previews/units/tool-approval";
import { renderQuestionPreview } from "@/app/components/previews/units/question";
import { renderTodoToolPreview } from "@/app/components/previews/units/todo-tool";
import { renderInputBarPreview } from "@/app/components/previews/units/input-bar";
import { renderEffortSelectorPreview } from "@/app/components/previews/units/effort-selector";
import { renderPlanPreview } from "@/app/components/previews/units/plan";
import { renderThinkingPreview } from "@/app/components/previews/units/thinking";
import { renderModelPickerPreview } from "@/app/components/previews/units/model-picker";
import { renderMarkdownPreview } from "@/app/components/previews/units/markdown";
import { renderWizardPreview } from "@/app/components/previews/units/wizard";
import { renderMessageActionsPreview } from "@/app/components/previews/units/message-actions";
import { renderSetupGuidePreview } from "@/app/components/previews/units/setup-guide";
import { renderContextPreview } from "@/app/components/previews/units/context";
import { renderCommandPalettePreview } from "@/app/components/previews/units/command-palette";
import { renderCodeBlockPreview } from "@/app/components/previews/units/code-block";
import { renderAgentStatusPreview } from "@/app/components/previews/units/agent-status";
import { renderProgressTrackerPreview } from "@/app/components/previews/units/progress-tracker";
import { renderDiffTimelinePreview } from "@/app/components/previews/units/diff-timeline";
import { renderTurnSummaryPreview } from "@/app/components/previews/units/turn-summary";
import { renderDiffViewPreview } from "@/app/components/previews/units/diff-view";
import { renderFileAttachmentPreview } from "@/app/components/previews/units/file-attachment";
import { renderConfirmDialogPreview } from "@/app/components/previews/units/confirm-dialog";
import { renderDiffFileListPreview } from "@/app/components/previews/units/diff-file-list";
import { renderCompactBoundaryPreview } from "@/app/components/previews/units/compact-boundary";
import { renderIdleReturnPreview } from "@/app/components/previews/units/idle-return";
import { renderNewCheckpointsPreview } from "@/app/components/previews/units/new-checkpoints";
import { renderNewCommitsPreview } from "@/app/components/previews/units/new-commits";
import { renderNewDecisionsPreview } from "@/app/components/previews/units/new-decisions";
import { renderNewPromptsPreview } from "@/app/components/previews/units/new-prompts";
import { renderNewVoiceSessionPreview } from "@/app/components/previews/units/new-voice-session";
import { renderNewAttemptsPreview } from "@/app/components/previews/units/new-attempts";
import { renderNewFindingsPreview } from "@/app/components/previews/units/new-findings";
import { renderNewToolLogPreview } from "@/app/components/previews/units/new-tool-log";
import { renderNewTracePreview } from "@/app/components/previews/units/new-trace";
import { renderNewReviewQueuePreview } from "@/app/components/previews/units/new-review-queue";
import { renderNewLedgerPreview } from "@/app/components/previews/units/new-ledger";
import { renderNewApprovalQueuePreview } from "@/app/components/previews/units/new-approval-queue";
import { renderNewResearchPreview } from "@/app/components/previews/units/new-research";
import { renderNewSourcesPreview } from "@/app/components/previews/units/new-sources";
import { renderNewCompactionPreview } from "@/app/components/previews/units/new-compaction";
import { renderNewReasoningPreview } from "@/app/components/previews/units/new-reasoning";
import { renderFamSettingsPreview } from "@/app/components/previews/units/fam-settings";
import { renderFamDiffPreview } from "@/app/components/previews/units/fam-diff";
import { renderFamSessionsPreview } from "@/app/components/previews/units/fam-sessions";
import { renderFamPermissionsPreview } from "@/app/components/previews/units/fam-permissions";
import { renderFamMcpPreview } from "@/app/components/previews/units/fam-mcp";
import { renderFamAgentsPreview } from "@/app/components/previews/units/fam-agents";
import { renderFamPrimitivesPreview } from "@/app/components/previews/units/fam-primitives";
import { renderFamVoicePreview } from "@/app/components/previews/units/fam-voice";
import { renderFamInputPreview } from "@/app/components/previews/units/fam-input";
import { renderFamToolsPreview } from "@/app/components/previews/units/fam-tools";
import { renderFamStatusPreview } from "@/app/components/previews/units/fam-status";
import { renderFamMessagesPreview } from "@/app/components/previews/units/fam-messages";
import { renderFamChatPreview } from "@/app/components/previews/units/fam-chat";

const UNIT_PREVIEWS: ((previewId: string) => ReactNode | undefined)[] = [
  renderEntityListPreview,
  renderStatusBadgePreview,
  renderShortcutHintPreview,
  renderSpinnerPreview,
  renderTasksListPreview,
  renderTaskDetailPreview,
  renderTaskStatusPillPreview,
  renderAgentTreePreview,
  renderAgentMessagePreview,
  renderMcpServerListPreview,
  renderUsagePanelPreview,
  renderToolApprovalPreview,
  renderQuestionPreview,
  renderTodoToolPreview,
  renderInputBarPreview,
  renderEffortSelectorPreview,
  renderPlanPreview,
  renderThinkingPreview,
  renderModelPickerPreview,
  renderMarkdownPreview,
  renderWizardPreview,
  renderMessageActionsPreview,
  renderSetupGuidePreview,
  renderContextPreview,
  renderCommandPalettePreview,
  renderCodeBlockPreview,
  renderAgentStatusPreview,
  renderProgressTrackerPreview,
  renderDiffTimelinePreview,
  renderTurnSummaryPreview,
  renderDiffViewPreview,
  renderFileAttachmentPreview,
  renderConfirmDialogPreview,
  renderDiffFileListPreview,
  renderCompactBoundaryPreview,
  renderIdleReturnPreview,
  renderFamChatPreview,
  renderFamMessagesPreview,
  renderFamStatusPreview,
  renderFamToolsPreview,
  renderFamInputPreview,
  renderFamVoicePreview,
  renderFamPrimitivesPreview,
  renderFamAgentsPreview,
  renderFamMcpPreview,
  renderFamPermissionsPreview,
  renderFamSessionsPreview,
  renderFamDiffPreview,
  renderFamSettingsPreview,
  renderNewReasoningPreview,
  renderNewCompactionPreview,
  renderNewSourcesPreview,
  renderNewResearchPreview,
  renderNewApprovalQueuePreview,
  renderNewLedgerPreview,
  renderNewReviewQueuePreview,
  renderNewTracePreview,
  renderNewToolLogPreview,
  renderNewFindingsPreview,
  renderNewAttemptsPreview,
  renderNewVoiceSessionPreview,
  renderNewPromptsPreview,
  renderNewDecisionsPreview,
  renderNewCommitsPreview,
  renderNewCheckpointsPreview,
];

export function renderUnitPreview(previewId: string): ReactNode | undefined {
  for (const render of UNIT_PREVIEWS) {
    const preview = render(previewId);
    if (preview !== undefined) return preview;
  }
  return undefined;
}
