"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@mantine/core";
import { TodoTool, type TodoItem } from "@sinups/ai-kit";
import { PreviewControls } from "../frames";

const STEPS: Pick<TodoItem, "id" | "content" | "activeForm">[] = [
  { id: "read", content: "Read the bug report", activeForm: "Reading" },
  { id: "repro", content: "Reproduce the crash", activeForm: "Running" },
  { id: "patch", content: "Patch the checkout form", activeForm: "Editing" },
  { id: "note", content: "Write the release note", activeForm: "Writing" },
  { id: "pr", content: "Open a pull request", activeForm: "Opening" },
];

function stepsAt(current: number): TodoItem[] {
  return STEPS.map((step, index) => ({
    ...step,
    status: index < current ? "completed" : index === current ? "in_progress" : "pending",
  }));
}

const TEAM: TodoItem[] = [
  { id: "brief", content: "Read the brief", status: "completed", owner: { name: "lead", color: "blue" } },
  { id: "api", content: "Add the discounts API", status: "in_progress", activeForm: "Writing the handler", owner: { name: "backend", color: "teal" } },
  { id: "ui", content: "Discount field in the invoice form", status: "in_progress", owner: { name: "ui", color: "grape" } },
  { id: "tests", content: "Integration tests", status: "pending", blockedBy: ["api", "ui"] },
  { id: "docs", content: "Update API docs", status: "pending", blockedBy: ["api"] },
  { id: "deploy", content: "Deploy preview", status: "pending", blockedBy: ["tests"] },
  { id: "lint", content: "Fix lint warnings", status: "completed" },
];

const LONG: TodoItem[] = [
  { id: "a", content: "Read the bug report", status: "completed" },
  {
    id: "b",
    content:
      "Reproduce the crash on the checkout page with an empty cart, a saved card that expired last month and a discount code applied twice",
    status: "in_progress",
    activeForm: "Reproducing",
  },
  { id: "c", content: "packages/checkout/src/components/CheckoutForm/__tests__/CheckoutForm.empty-cart.test.tsx", status: "pending" },
];

const part = (todos: TodoItem[], extra: Record<string, unknown> = {}) => ({
  type: "tool-TodoWrite",
  toolCallId: "todo-preview",
  state: "output-available",
  input: { todos },
  ...extra,
});

function Column({ children, width = 360 }: { children: ReactNode; width?: number }) {
  return (
    <div className="mx-auto max-w-full" style={{ width }}>
      {children}
    </div>
  );
}

function LiveTodos() {
  const [current, setCurrent] = useState(2);
  const done = current >= STEPS.length;
  return (
    <div>
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" onClick={() => setCurrent(done ? 0 : current + 1)}>
          {done ? "Start over" : "Finish the step"}
        </Button>
      </PreviewControls>
      <div className="p-4">
        <Column>
          <TodoTool
            title="Fix the checkout crash"
            chatStatus={done ? "ready" : "streaming"}
            part={part(stepsAt(current), { toolCallId: "todo-live" })}
          />
        </Column>
      </div>
    </div>
  );
}

export function renderTodoToolPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "TodoTool/new":
      return (
        <Column>
          <TodoTool title="Fix the checkout crash" part={part(stepsAt(2), { output: { oldTodos: [] } })} />
        </Column>
      );
    case "TodoTool/plain":
      return (
        <Column>
          <TodoTool part={part(stepsAt(2))} />
        </Column>
      );
    case "TodoTool/live":
      return <LiveTodos />;
    case "TodoTool/single":
      return (
        <Column>
          <TodoTool part={part(stepsAt(3), { output: { oldTodos: stepsAt(2) } })} />
        </Column>
      );
    case "TodoTool/multiple":
      return (
        <Column>
          <TodoTool part={part(stepsAt(5), { output: { oldTodos: stepsAt(2) } })} />
        </Column>
      );
    case "TodoTool/team":
      return (
        <Column width={420}>
          <TodoTool title="Discounts in invoices" part={part(TEAM)} />
        </Column>
      );
    case "TodoTool/limit":
      return (
        <Column width={420}>
          <TodoTool maxVisible={3} part={part(TEAM)} />
        </Column>
      );
    case "TodoTool/pending":
      return (
        <Column>
          <TodoTool
            chatStatus="streaming"
            part={{ type: "tool-TodoWrite", toolCallId: "todo-pending", state: "input-streaming", input: {} }}
          />
        </Column>
      );
    case "TodoTool/error":
      return (
        <Column>
          <TodoTool
            part={part(stepsAt(2), {
              state: "output-error",
              errorText: "Could not write .agent/todos.json: the file is locked by another session",
            })}
          />
        </Column>
      );
    case "TodoTool/interrupted":
      return (
        <Column>
          <TodoTool chatStatus="ready" part={part(stepsAt(2), { state: "input-available" })} />
        </Column>
      );
    case "TodoTool/long":
      return (
        <Column width={300}>
          <TodoTool title="Fix the checkout crash for customers with an empty cart" part={part(LONG)} />
        </Column>
      );
    default:
      return undefined;
  }
}
