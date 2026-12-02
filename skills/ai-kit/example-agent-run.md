# Example: background agents and their sub-agents

Request: "Our orchestrator starts sub-agents and shell jobs in the background. Show them in a side panel: what runs,
what failed, the output, and who started whom."

## Plan

```
Data:      a flat list of tasks from the backend, each with id, parentId, kind, status, timestamps
Tree:      buildTaskTree(flat) once per update – the kit nests children by parentId
Region:    side panel → BackgroundTasksPanel (list + detail); a page of its own → TaskList + TaskDetail
Who:       one orchestrator run as a tree → AgentTree on the same tasks
Actions:   onStop, onRetryTask, onRemove call the backend; the list shows pending and errors itself
States:    loading while the first response is on its way, error + onRetry when it fails
```

## AgentRuns.tsx

```tsx
import { useMemo } from "react";
import {
  AgentTree,
  BackgroundTasksPanel,
  buildTaskTree,
  type BackgroundTask,
} from "@sinups/ai-kit";

type RunsState = {
  tasks: BackgroundTask[];
  loading: boolean;
  error?: string;
  reload: () => void;
};

export function AgentRuns({ runs }: { runs: RunsState }) {
  const tree = useMemo(() => buildTaskTree(runs.tasks), [runs.tasks]);

  return (
    <BackgroundTasksPanel
      tasks={tree}
      loading={runs.loading}
      error={runs.error}
      onRetry={runs.reload}
      onStop={(task) => stopTask(task.id)}
      onRetryTask={(task) => retryTask(task.id)}
      onRemove={(task) => removeTask(task.id)}
    />
  );
}

export function RunTree({ tasks, onOpen }: { tasks: BackgroundTask[]; onOpen: (task: BackgroundTask) => void }) {
  const tree = useMemo(() => buildTaskTree(tasks), [tasks]);
  return <AgentTree tasks={tree} onSelect={onOpen} />;
}
```

`stopTask`, `retryTask` and `removeTask` are the app's own calls; they may return a promise.

## Mapping the backend onto `BackgroundTask`

| Field | From |
| --- | --- |
| `id`, `parentId` | the span or job id and the id of the run that started it |
| `kind` | `agent` for sub-agents, `shell` for commands, `remote` for cloud runs, `workflow` for pipelines |
| `status` | `queued`, `running`, `completed`, `failed`, `cancelled` – map the backend's own states onto these |
| `startedAt`, `endedAt` | timestamps (ms or `Date`); the elapsed time stops at `endedAt` |
| `progress` | `{ value, max }` only when the end is known; leave it out otherwise |
| `tokens`, `toolUses` | the task's own usage, not a sum of its children |
| `lastActivity`, `output`, `error`, `exitCode` | the latest step, the log, the failure message, the exit code of a shell task |

## Notes

- Don't add a second progress bar or a status dot next to the rows; the list already shows them.
- In a chat with an inspector, put the panel next to `AgentChat` in a `ChatInspectorLayout`, or open it in
  `BackgroundTasksDrawer` on narrow screens.
- `TaskDetail` takes `onSteer(taskId, text)` to send a note to a running agent; leave it out when the backend can't
  take one.
