import type { AeComponentTokenFiles, AeComponentTokenMeta } from "./component-tokens";

export const PLAN_COMPONENT_TOKENS = {
  "plan-tool-action-font-size": {
    component: "PlanTool",
    kind: "length",
    description: "Font size of the buttons in the footer of a plan card",
  },
  "plan-tool-action-height": {
    component: "PlanTool",
    kind: "length",
    description: "Height of the buttons and of the approved mark in the footer of a plan card",
  },
  "plan-tool-action-padding-x": {
    component: "PlanTool",
    kind: "length",
    description: "Horizontal padding inside the buttons of a plan card, without their border",
  },
  "plan-tool-body-bg": {
    component: "PlanTool",
    kind: "color",
    description: "Background of the plan text and of the fade over a collapsed summary",
  },
  "plan-tool-body-border-top": {
    component: "PlanTool",
    kind: "other",
    description: "Line between the header and the plan text, as a border shorthand",
  },
  "plan-tool-body-padding-top": {
    component: "PlanTool",
    kind: "length",
    description: "Space between the header of a plan card and the plan title",
  },
  "plan-tool-body-shadow": {
    component: "PlanTool",
    kind: "shadow",
    description: "Shadow of the plan text block, used to draw the line above it",
  },
  "plan-tool-collapsed-height": {
    component: "PlanTool",
    kind: "length",
    description: "Height the plan summary is cut to until it is expanded",
  },
  "plan-tool-content-padding": {
    component: "PlanTool",
    kind: "length",
    description: "Padding of the plan title and of the summary",
  },
  "plan-tool-content-padding-bottom": {
    component: "PlanTool",
    kind: "length",
    description: "Space between the plan text and the footer of a plan card",
  },
  "plan-tool-fade-height": {
    component: "PlanTool",
    kind: "length",
    description: "Height of the fade over the last lines of a collapsed summary",
  },
  "plan-tool-fade-stop": {
    component: "PlanTool",
    kind: "other",
    description: "Point of the fade, as a percentage, where the summary is fully covered",
  },
  "plan-tool-file-name-color": {
    component: "PlanTool",
    kind: "color",
    description: "Color of the file name in the header of a plan card",
  },
  "plan-tool-fits-fade-opacity": {
    component: "PlanTool",
    kind: "number",
    description: "Opacity of the fade when the whole summary fits without expanding",
  },
  "plan-tool-floating-footer-border-top": {
    component: "PlanTool",
    kind: "other",
    description: "Line above the footer while the summary is collapsed, as a border shorthand",
  },
  "plan-tool-floating-footer-padding": {
    component: "PlanTool",
    kind: "length",
    description: "Padding of the footer while the summary is collapsed",
  },
  "plan-tool-floating-footer-position": {
    component: "PlanTool",
    kind: "other",
    description:
      "Position of the footer while the summary is collapsed: absolute lays it over the fade, static keeps it below",
  },
  "plan-tool-footer-border-top": {
    component: "PlanTool",
    kind: "other",
    description: "Line above the footer of an expanded plan, as a border shorthand",
  },
  "plan-tool-footer-gap": {
    component: "PlanTool",
    kind: "length",
    description: "Space between the buttons in the footer of a plan card",
  },
  "plan-tool-footer-margin-top": {
    component: "PlanTool",
    kind: "length",
    description: "Space between the expanded summary and the footer",
  },
  "plan-tool-footer-min-height": {
    component: "PlanTool",
    kind: "length",
    description: "Smallest height of the footer of a plan card",
  },
  "plan-tool-footer-padding": {
    component: "PlanTool",
    kind: "length",
    description: "Padding of the footer of an expanded plan",
  },
  "plan-tool-header-gap": {
    component: "PlanTool",
    kind: "length",
    description: "Space between the file icon and the file name",
  },
  "plan-tool-header-height": {
    component: "PlanTool",
    kind: "length",
    description: "Height of the header of a plan card; auto lets it grow from its content",
  },
  "plan-tool-header-padding": {
    component: "PlanTool",
    kind: "length",
    description: "Padding of the header of a plan card",
  },
  "plan-tool-icon-size": {
    component: "PlanTool",
    kind: "length",
    description: "Size of the file icon in the header of a plan card",
  },
  "plan-tool-quiet-color": {
    component: "PlanTool",
    kind: "color",
    description: "Text color of the Read detailed plan button",
  },
  "plan-tool-quiet-hover-bg": {
    component: "PlanTool",
    kind: "color",
    description: "Background of the Read detailed plan button under the pointer",
  },
  "plan-tool-quiet-offset": {
    component: "PlanTool",
    kind: "length",
    description:
      "Horizontal margin of the Read detailed plan button; a negative value lines its text up with the plan text",
  },
  "plan-tool-title-font-size": {
    component: "PlanTool",
    kind: "length",
    description: "Font size of the plan title in a plan card",
  },
  "plan-tool-title-font-weight": {
    component: "PlanTool",
    kind: "number",
    description: "Font weight of the plan title in a plan card",
  },
  "plan-tool-title-line-height": {
    component: "PlanTool",
    kind: "length",
    description: "Line height of the plan title in a plan card",
  },
  "plan-tool-toggle-hover-bg": {
    component: "PlanTool",
    kind: "color",
    description: "Background of the expand toggle in the header under the pointer",
  },
  "plan-approval-action-font-size": {
    component: "PlanApproval",
    kind: "length",
    description: "Font size of the buttons in the footer of a plan review card",
  },
  "plan-approval-action-height": {
    component: "PlanApproval",
    kind: "length",
    description: "Height of the buttons in the footer of a plan review card",
  },
  "plan-approval-action-padding-x": {
    component: "PlanApproval",
    kind: "length",
    description:
      "Horizontal padding inside the buttons of a plan review card, without their border",
  },
  "plan-approval-actions-mid-align": {
    component: "PlanApproval",
    kind: "other",
    description:
      "Cross-axis alignment of the three review actions in a footer narrower than 24rem; stretch makes them full width",
  },
  "plan-approval-actions-mid-direction": {
    component: "PlanApproval",
    kind: "other",
    description:
      "Direction of the three review actions in a footer narrower than 24rem: row keeps them in a line, column stacks them",
  },
  "plan-approval-split-mid-direction": {
    component: "PlanApproval",
    kind: "other",
    description:
      "Direction of the review actions with a split approve button in a footer narrower than 27rem: row keeps them in a line, column stacks them",
  },
  "plan-approval-split-mid-align": {
    component: "PlanApproval",
    kind: "other",
    description:
      "Cross-axis alignment of the review actions with a split approve button in a footer narrower than 27rem; stretch makes them full width",
  },
  "plan-approval-split-mid-offset": {
    component: "PlanApproval",
    kind: "length",
    description:
      "Inline start offset of the review actions with a split approve button in a footer narrower than 27rem",
  },
  "plan-approval-split-mid-grow": {
    component: "PlanApproval",
    kind: "number",
    description:
      "Grow factor of the approve part of a split approve button in a footer narrower than 27rem; 1 makes it fill the row",
  },
  "plan-approval-actions-offset": {
    component: "PlanApproval",
    kind: "length",
    description:
      "Start margin of the three review actions; a negative value gives the row more room next to the footer padding",
  },
  "plan-approval-actions-gap": {
    component: "PlanApproval",
    kind: "length",
    description: "Space between the buttons of a plan review card",
  },
  "plan-approval-bg": {
    component: "PlanApproval",
    kind: "color",
    description: "Background of a plan review card and of the fade over a collapsed plan",
  },
  "plan-approval-body-padding": {
    component: "PlanApproval",
    kind: "length",
    description: "Padding around the plan text of a plan review card",
  },
  "plan-approval-footer-border-top": {
    component: "PlanApproval",
    kind: "other",
    description: "Line above the footer of a plan review card, as a border shorthand",
  },
  "plan-approval-footer-padding": {
    component: "PlanApproval",
    kind: "length",
    description: "Padding of the footer of a plan review card",
  },
  "plan-approval-header-padding": {
    component: "PlanApproval",
    kind: "length",
    description: "Padding of the header with the file name and the plan title",
  },
  "plan-approval-icon-size": {
    component: "PlanApproval",
    kind: "length",
    description: "Size of the file icon in the header of a plan review card",
  },
  "plan-approval-meta-font-family": {
    component: "PlanApproval",
    kind: "font",
    description: "Font of the file name in the header of a plan review card",
  },
  "plan-approval-quiet-color": {
    component: "PlanApproval",
    kind: "color",
    description: "Text color of the secondary buttons of a plan review card",
  },
  "plan-approval-quiet-hover-bg": {
    component: "PlanApproval",
    kind: "color",
    description: "Background of the secondary buttons of a plan review card under the pointer",
  },
  "plan-approval-title-font-size": {
    component: "PlanApproval",
    kind: "length",
    description: "Font size of the plan title in a plan review card",
  },
  "plan-approval-title-line-height": {
    component: "PlanApproval",
    kind: "length",
    description: "Line height of the plan title in a plan review card",
  },
  "plan-approval-toggle-color": {
    component: "PlanApproval",
    kind: "color",
    description: "Color of the control that shows the full plan",
  },
  "plan-approval-toggle-font-size": {
    component: "PlanApproval",
    kind: "length",
    description: "Font size of the control that shows the full plan",
  },
  "plan-tool-steps-padding": {
    component: "PlanTool",
    kind: "other",
    description: "Padding around the list of steps in the step view of a plan card or a plan review card",
  },
  "plan-tool-step-marker-size": {
    component: "PlanTool",
    kind: "length",
    description: "Size of the numbered circle that marks each step in the step view",
  },
  "plan-tool-step-padding-top": {
    component: "PlanTool",
    kind: "length",
    description: "Space above and below each step row in the step view",
  },
  "plan-tool-step-padding-x": {
    component: "PlanTool",
    kind: "length",
    description: "Horizontal padding of each step row in the step view",
  },
  "plan-tool-step-gap": {
    component: "PlanTool",
    kind: "length",
    description: "Space between the step marker, the step text and its time",
  },
  "plan-tool-step-name-font-weight": {
    component: "PlanTool",
    kind: "number",
    description: "Font weight of the step title in the step view",
  },
  "plan-tool-step-name-line-height": {
    component: "PlanTool",
    kind: "length",
    description: "Line height of the step title; the marker is centered on its first line",
  },
  "plan-tool-step-ring-color": {
    component: "PlanTool",
    kind: "color",
    description: "Color of the hairline ring around the number of a pending step",
  },
  "plan-tool-step-done-fill": {
    component: "PlanTool",
    kind: "color",
    description: "Fill of the marker of a finished step behind its check",
  },
  "plan-tool-step-pending-color": {
    component: "PlanTool",
    kind: "color",
    description: "Color of the title of a step that has not started yet",
  },
  "plan-tool-step-rail-color": {
    component: "PlanTool",
    kind: "color",
    description: "Color of the vertical line that joins the markers of the steps",
  },
  "plan-tool-step-rail-idle-color": {
    component: "PlanTool",
    kind: "color",
    description: "Color of the vertical line between steps while none has started; transparent hides it until the run begins",
  },
  "plan-tool-step-rail-done-color": {
    component: "PlanTool",
    kind: "color",
    description: "Color of the vertical line below a finished step",
  },
  "plan-tool-run-font-size": {
    component: "PlanTool",
    kind: "length",
    description: "Font size of the run status in the footer of the step view",
  },
  "plan-tool-estimate-gap": {
    component: "PlanTool",
    kind: "length",
    description:
      "Space between the clock and the time estimate on the right of a plan header, in PlanTool and PlanApproval",
  },
  "plan-tool-estimate-font-size": {
    component: "PlanTool",
    kind: "length",
    description:
      "Font size of the time estimate on the right of a plan header, in PlanTool and PlanApproval",
  },
  "plan-tool-estimate-color": {
    component: "PlanTool",
    kind: "color",
    description:
      "Color of the time estimate and its clock on the right of a plan header, in PlanTool and PlanApproval",
  },
  "plan-tool-estimate-icon-size": {
    component: "PlanTool",
    kind: "length",
    description: "Size of the clock before the time estimate of a plan",
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const PLAN_TOKEN_FILES: AeComponentTokenFiles = {
  PlanTool: {
    prefix: "plan-tool-",
    files: ["tools/PlanTool.module.css", "tools/PlanSteps.module.css"],
  },
  PlanApproval: {
    prefix: "plan-approval-",
    files: ["message-actions/PlanApproval/PlanApproval.module.css"],
  },
};
