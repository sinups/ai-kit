import type { UnitHeights } from "@/app/data/units/types";
import * as entityList from "@/app/data/units/entity-list";
import * as statusBadge from "@/app/data/units/status-badge";
import * as shortcutHint from "@/app/data/units/shortcut-hint";
import * as spinner from "@/app/data/units/spinner";
import * as tasksList from "@/app/data/units/tasks-list";
import * as taskDetail from "@/app/data/units/task-detail";
import * as taskStatusPill from "@/app/data/units/task-status-pill";
import * as agentTree from "@/app/data/units/agent-tree";
import * as agentMessage from "@/app/data/units/agent-message";
import * as mcpServerList from "@/app/data/units/mcp-server-list";
import * as usagePanel from "@/app/data/units/usage-panel";
import * as toolApproval from "@/app/data/units/tool-approval";
import * as question from "@/app/data/units/question";
import * as todoTool from "@/app/data/units/todo-tool";
import * as inputBar from "@/app/data/units/input-bar";
import * as effortSelector from "@/app/data/units/effort-selector";
import * as plan from "@/app/data/units/plan";
import * as thinking from "@/app/data/units/thinking";
import * as modelPicker from "@/app/data/units/model-picker";
import * as markdown from "@/app/data/units/markdown";
import * as wizard from "@/app/data/units/wizard";
import * as messageActions from "@/app/data/units/message-actions";
import * as setupGuide from "@/app/data/units/setup-guide";
import * as context from "@/app/data/units/context";
import * as commandPalette from "@/app/data/units/command-palette";
import * as codeBlock from "@/app/data/units/code-block";
import * as agentStatus from "@/app/data/units/agent-status";
import * as progressTracker from "@/app/data/units/progress-tracker";
import * as diffTimeline from "@/app/data/units/diff-timeline";
import * as turnSummary from "@/app/data/units/turn-summary";
import * as diffView from "@/app/data/units/diff-view";
import * as fileAttachment from "@/app/data/units/file-attachment";
import * as confirmDialog from "@/app/data/units/confirm-dialog";
import * as diffFileList from "@/app/data/units/diff-file-list";
import * as compactBoundary from "@/app/data/units/compact-boundary";
import * as idleReturn from "@/app/data/units/idle-return";
import * as newSuggestionDiff from "@/app/data/units/new-suggestion-diff";
import * as newDelegate from "@/app/data/units/new-delegate";
import * as newComments from "@/app/data/units/new-comments";
import * as newSchedule from "@/app/data/units/new-schedule";
import * as newJobQueue from "@/app/data/units/new-job-queue";
import * as newLanes from "@/app/data/units/new-lanes";
import * as newSourceMap from "@/app/data/units/new-source-map";
import * as newConflicts from "@/app/data/units/new-conflicts";
import * as newIssues from "@/app/data/units/new-issues";
import * as newDraftReview from "@/app/data/units/new-draft-review";
import * as newTips from "@/app/data/units/new-tips";
import * as newRecommendation from "@/app/data/units/new-recommendation";
import * as newRerank from "@/app/data/units/new-rerank";
import * as newFanOut from "@/app/data/units/new-fan-out";
import * as newLoop from "@/app/data/units/new-loop";
import * as newHandoff from "@/app/data/units/new-handoff";
import * as newFleet from "@/app/data/units/new-fleet";
import * as newToolActivity from "@/app/data/units/new-tool-activity";
import * as newTokenBudget from "@/app/data/units/new-token-budget";
import * as newTimeSplit from "@/app/data/units/new-time-split";
import * as newRecap from "@/app/data/units/new-recap";
import * as newCheckpoints from "@/app/data/units/new-checkpoints";
import * as newCommits from "@/app/data/units/new-commits";
import * as newDecisions from "@/app/data/units/new-decisions";
import * as newPrompts from "@/app/data/units/new-prompts";
import * as newVoiceSession from "@/app/data/units/new-voice-session";
import * as newAttempts from "@/app/data/units/new-attempts";
import * as newFindings from "@/app/data/units/new-findings";
import * as newToolLog from "@/app/data/units/new-tool-log";
import * as newTrace from "@/app/data/units/new-trace";
import * as newReviewQueue from "@/app/data/units/new-review-queue";
import * as newLedger from "@/app/data/units/new-ledger";
import * as newApprovalQueue from "@/app/data/units/new-approval-queue";
import * as newResearch from "@/app/data/units/new-research";
import * as newSources from "@/app/data/units/new-sources";
import * as newCompaction from "@/app/data/units/new-compaction";
import * as newReasoning from "@/app/data/units/new-reasoning";
import * as famSettings from "@/app/data/units/fam-settings";
import * as famDiff from "@/app/data/units/fam-diff";
import * as famSessions from "@/app/data/units/fam-sessions";
import * as famPermissions from "@/app/data/units/fam-permissions";
import * as famMcp from "@/app/data/units/fam-mcp";
import * as famAgents from "@/app/data/units/fam-agents";
import * as famPrimitives from "@/app/data/units/fam-primitives";
import * as famVoice from "@/app/data/units/fam-voice";
import * as famInput from "@/app/data/units/fam-input";
import * as famTools from "@/app/data/units/fam-tools";
import * as famStatus from "@/app/data/units/fam-status";
import * as famMessages from "@/app/data/units/fam-messages";
import * as famChat from "@/app/data/units/fam-chat";
import type { UnitData } from "@/app/data/units/types";

export const UNITS: UnitData[] = [
  entityList,
  statusBadge,
  shortcutHint,
  spinner,
  tasksList,
  taskDetail,
  taskStatusPill,
  agentTree,
  agentMessage,
  mcpServerList,
  usagePanel,
  toolApproval,
  question,
  todoTool,
  inputBar,
  effortSelector,
  plan,
  thinking,
  modelPicker,
  markdown,
  wizard,
  messageActions,
  setupGuide,
  context,
  commandPalette,
  codeBlock,
  agentStatus,
  progressTracker,
  diffTimeline,
  turnSummary,
  diffView,
  fileAttachment,
  confirmDialog,
  diffFileList,
  compactBoundary,
  idleReturn,
  famChat,
  famMessages,
  famStatus,
  famTools,
  famInput,
  famVoice,
  famPrimitives,
  famAgents,
  famMcp,
  famPermissions,
  famSessions,
  famDiff,
  famSettings,
  newReasoning,
  newCompaction,
  newSources,
  newResearch,
  newApprovalQueue,
  newLedger,
  newReviewQueue,
  newTrace,
  newToolLog,
  newFindings,
  newAttempts,
  newVoiceSession,
  newPrompts,
  newDecisions,
  newCommits,
  newCheckpoints,
  newRecap,
  newTimeSplit,
  newTokenBudget,
  newToolActivity,
  newFleet,
  newHandoff,
  newLoop,
  newFanOut,
  newRerank,
  newRecommendation,
  newTips,
  newDraftReview,
  newIssues,
  newConflicts,
  newSourceMap,
  newLanes,
  newJobQueue,
  newSchedule,
  newComments,
  newDelegate,
  newSuggestionDiff,
];

export const UNIT_DOCS = UNITS.flatMap((unit) => unit.docs);

export const UNIT_GUIDES = UNITS.map((unit) => unit.guides);

export const UNIT_CHANGELOGS = UNITS.map((unit) => unit.changelog);

export const UNIT_HEIGHTS = UNITS.reduce<UnitHeights>(
  (heights, unit) => ({ ...heights, ...unit.heights }),
  {},
);
