import type { MantineColor } from '@mantine/core';

export type BackgroundTaskKind = 'shell' | 'agent' | 'remote' | 'workflow';

export type BackgroundTaskStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface BackgroundTaskProgress {
  /** Current progress, a percentage when `max` is omitted */
  value: number;
  /** Value that means done, `100` by default */
  max?: number;
  /** Short text such as `3 of 8 files` */
  label?: string;
}

export interface AgentIdentity {
  /** Agent or teammate name */
  name: string;
  /** Mantine color that identifies the agent across the UI */
  color?: MantineColor;
}

export interface AgentMessageData {
  /** Stable unique id */
  id: string;
  /** Sender */
  from: AgentIdentity;
  /** Recipient, omitted for a broadcast */
  to?: AgentIdentity;
  /** One-line summary shown collapsed */
  summary: string;
  /** Full message text revealed on expand */
  content?: string;
  /** Moment the message was sent */
  timestamp?: number | Date;
}

export interface BackgroundTaskHiddenSummary {
  /** Running tasks left out of the visible rows */
  running: number;
  /** Queued tasks left out of the visible rows */
  queued: number;
  /** Completed, failed and cancelled tasks left out of the visible rows */
  finished: number;
}

export interface BackgroundTask {
  /** Stable unique id */
  id: string;
  /** What runs the task */
  kind: BackgroundTaskKind;
  /** Short name shown in lists */
  title: string;
  /** Longer explanation of what the task does */
  description?: string;
  /** Lifecycle status */
  status: BackgroundTaskStatus;
  /** Moment the task started running */
  startedAt?: number | Date;
  /** Moment the task finished, elapsed time stops here */
  endedAt?: number | Date;
  /** Determinate progress, omitted for tasks without a known end */
  progress?: BackgroundTaskProgress;
  /** Tokens used by the task, for agent tasks */
  tokens?: number;
  /** Number of tool calls made by the task, for agent tasks */
  toolUses?: number;
  /** Latest thing the task did, one line */
  lastActivity?: string;
  /** Accumulated output log */
  output?: string;
  /** Failure message */
  error?: string;
  /** Exit code of a finished shell task */
  exitCode?: number;
  /** Ids of tasks that must finish before this one can start */
  blockedBy?: string[];
  /** Agent or teammate that owns the task */
  owner?: AgentIdentity;
  /** Messages exchanged with other agents, shown in the Messages tab */
  messages?: AgentMessageData[];
  /** Id of the parent task, used by `buildTaskTree` */
  parentId?: string;
  /** Nested subtasks, for example subagents started by an agent */
  children?: BackgroundTask[];
}

export interface BackgroundTaskSummary {
  /** Every task of the array that was counted; subtasks in `children` are not counted */
  total: number;
  /** Tasks with status `queued` */
  queued: number;
  /** Tasks with status `running` */
  running: number;
  /** Tasks with status `completed` */
  completed: number;
  /** Tasks with status `failed` */
  failed: number;
  /** Tasks with status `cancelled` */
  cancelled: number;
}

export type BackgroundTaskGroup = 'running' | 'queued' | 'finished';

export interface BackgroundTaskLabels {
  /** Accessible name of the task list and title of `BackgroundTasksDrawer`, `Background tasks` by default */
  title: string;
  /** Heading of the group of running tasks, `Running` by default */
  groupRunning: string;
  /** Heading of the group of queued tasks, `Queued` by default */
  groupQueued: string;
  /** Heading of the group of completed, failed and cancelled tasks, `Finished` by default */
  groupFinished: string;
  /** Status word of a queued task, `Queued` by default */
  statusQueued: string;
  /** Status word of a running task, `Running` by default */
  statusRunning: string;
  /** Status word of a completed task, `Completed` by default */
  statusCompleted: string;
  /** Status word of a failed task, `Failed` by default */
  statusFailed: string;
  /** Status word of a cancelled task, `Cancelled` by default */
  statusCancelled: string;
  /** Kind filter option that shows every kind, `All` by default */
  kindAll: string;
  /** Name of the `shell` kind, `Shell` by default */
  kindShell: string;
  /** Name of the `agent` kind, `Agent` by default */
  kindAgent: string;
  /** Name of the `remote` kind, `Remote` by default */
  kindRemote: string;
  /** Name of the `workflow` kind, `Workflow` by default */
  kindWorkflow: string;
  /** Accessible name of the kind filter, `Task kind` by default */
  kindFilter: string;
  /** Placeholder and accessible name of the search field, `Search tasks` by default */
  search: string;
  /** Title of the empty list and of an empty `AgentTree`, `No background tasks` by default */
  emptyTitle: string;
  /** Second line of the empty list, `Shell commands and subagents started by the agent appear here` by default */
  emptyDescription: string;
  /** Text when search or the kind filter hides every task, `No matching tasks` by default */
  noResults: string;
  /** Action that stops a running or queued task, `Stop` by default */
  stop: string;
  /** Action that starts a failed or cancelled task again, `Retry` by default */
  retry: string;
  /** Action that removes a finished task from the list, `Remove` by default */
  remove: string;
  /** Accessible name of the menu of task actions, `Task actions` by default */
  actions: string;
  /** Tab with the output log in `TaskDetail`, `Output` by default */
  output: string;
  /** Tab with subtasks in `TaskDetail`, accessible name of `AgentTree` and of the subtask count in a row, `Subtasks` by default */
  subtasks: string;
  /** Text of an empty output log, `No output yet` by default */
  noOutput: string;
  /** Button that copies the output log, `Copy output` by default */
  copy: string;
  /** Confirmation after the output log was copied, `Copied` by default */
  copied: string;
  /** Button that scrolls the output log back to its end, `Scroll to latest` by default */
  scrollToLatest: string;
  /** Noun after the token count, `tokens` by default */
  tokens: string;
  /** Noun after the count of tool calls, `tool uses` by default */
  toolUses: string;
  /** Accessible name of the button that expands a node of `AgentTree`, `Expand` by default */
  expand: string;
  /** Accessible name of the button that collapses a node of `AgentTree`, `Collapse` by default */
  collapse: string;
  /** Button that returns from the detail to the list in a narrow panel, `All tasks` by default */
  back: string;
  /** Title of the detail pane before a task is selected, `Select a task` by default */
  selectTask: string;
  /** Second line of the detail pane before a task is selected, `Its output and subtasks will appear here` by default */
  selectTaskDescription: string;
  /** Word after the count of running tasks in `TaskStatusPill` and summaries, `running` by default */
  pillRunning: string;
  /** Word after the count of queued tasks in `TaskStatusPill` and summaries, `queued` by default */
  pillQueued: string;
  /** Word after the count of failed tasks in `TaskStatusPill` and summaries, `failed` by default */
  pillFailed: string;
  /** Word after the count of completed tasks in `TaskStatusPill` and summaries, `done` by default */
  pillCompleted: string;
  /** Text of `TaskStatusPill` without tasks, `No tasks` by default */
  pillEmpty: string;
  /** Button that loads the list again after `error`, `Retry` by default */
  loadRetry: string;
  /** Words before the titles of the tasks a task waits for, `Blocked by` by default */
  blockedBy: string;
  /** Word after the count of running tasks hidden by `maxVisible`, `in progress` by default */
  hiddenRunning: string;
  /** Word after the count of queued tasks hidden by `maxVisible`, `pending` by default */
  hiddenQueued: string;
  /** Word after the count of finished tasks hidden by `maxVisible`, `done` by default */
  hiddenFinished: string;
  /** Button that shows the tasks hidden by `maxVisible`, `Show all` by default */
  showAllTasks: string;
  /** Button that hides them again, `Show fewer` by default */
  showFewerTasks: string;
  /** Tab with messages between agents in `TaskDetail`, `Messages` by default */
  messages: string;
  /** Placeholder and accessible name of the field that sends an instruction to a running agent, `Send instruction to this agent` by default */
  steerPlaceholder: string;
  /** Button that sends the instruction, `Send` by default */
  steerSend: string;
  /** Accessible name of the button that opens a message of `AgentMessage`, `Show message` by default */
  showMessage: string;
  /** Accessible name of the button that closes it, `Hide message` by default */
  hideMessage: string;
  /** Recipient shown for a message sent to every agent, `everyone` by default */
  broadcast: string;
  /** Word read by screen readers between the sender and the recipient of an agent message, `to` by default */
  messageTo: string;
  /** Accessible name of the button that closes the error of a failed action, `Dismiss` by default */
  dismiss: string;
  /** Accessible name of the button that closes the search field, `Close search` by default */
  closeSearch: string;
}
