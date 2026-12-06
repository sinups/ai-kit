import type { KeyValuePair } from '../primitives/KeyValueEditor/key-value';
import type { JsonSchema } from '../primitives/SchemaView/schema';

export type McpTransport = 'stdio' | 'http' | 'sse';

export type McpServerStatus =
  | 'connected'
  | 'connecting'
  | 'disconnected'
  | 'error'
  | 'needs-auth'
  | 'disabled';

export type McpServerScope = 'user' | 'project' | 'local';

/** Called with the server when the user triggers a row or detail action */
export type McpServerAction = (server: McpServer) => void | Promise<void>;

export interface McpToolAnnotations {
  /** Human-readable name of the tool, used when the tool itself has no `title` */
  title?: string;
  /** The tool does not modify its environment, `false` by default */
  readOnlyHint?: boolean;
  /** A tool that is not read-only may perform destructive updates, `true` by default */
  destructiveHint?: boolean;
  /** Repeated calls with the same arguments have no additional effect, `false` by default */
  idempotentHint?: boolean;
  /** The tool interacts with an open world of external entities, `true` by default */
  openWorldHint?: boolean;
}

export interface McpToolDefinition {
  /** Unique tool name within the server */
  name: string;
  /** Human-readable name */
  title?: string;
  description?: string;
  /** JSON Schema of the tool arguments */
  inputSchema?: JsonSchema;
  /** JSON Schema of the structured result */
  outputSchema?: JsonSchema;
  annotations?: McpToolAnnotations;
}

export interface McpResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface McpPromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

export interface McpPrompt {
  name: string;
  description?: string;
  arguments?: McpPromptArgument[];
}

export interface McpServerCapabilities {
  tools?: boolean;
  resources?: boolean;
  prompts?: boolean;
  logging?: boolean;
}

export interface McpServer {
  /** Stable server id */
  id: string;
  /** Server name shown in lists and used as the tool prefix */
  name: string;
  transport: McpTransport;
  status: McpServerStatus;
  /** Last connection error, shown when `status` is `error` */
  error?: string;
  /** Where the server is configured */
  scope?: McpServerScope;
  /** Executable started for `stdio` servers */
  command?: string;
  /** Arguments of `command` */
  args?: string[];
  /** Endpoint of `http` and `sse` servers */
  url?: string;
  /** Environment variables of `stdio` servers */
  env?: KeyValuePair[];
  /** Request headers of `http` and `sse` servers */
  headers?: KeyValuePair[];
  /** Server version reported during initialization */
  version?: string;
  /** Usage instructions reported during initialization */
  instructions?: string;
  capabilities?: McpServerCapabilities;
  tools?: McpToolDefinition[];
  resources?: McpResource[];
  prompts?: McpPrompt[];
  /** Number of tools when `tools` is not loaded */
  toolCount?: number;
}

export interface McpServerDraft {
  /** Id of the edited server, `undefined` when adding */
  id?: string;
  name: string;
  scope: McpServerScope;
  transport: McpTransport;
  command: string;
  args: string[];
  url: string;
  env: KeyValuePair[];
  headers: KeyValuePair[];
}

export interface McpServerCandidate {
  /** Stable id of the candidate inside the list */
  id: string;
  /** Server name as found in the source configuration */
  name: string;
  transport: McpTransport;
  command?: string;
  args?: string[];
  url?: string;
  env?: KeyValuePair[];
  headers?: KeyValuePair[];
  /** Where the server was found, for example `.mcp.json` or `settings.json` */
  source?: string;
}

export interface McpDiscoveredServer extends McpServerCandidate {
  source: string;
}

export type McpConfigWarningKind =
  | 'duplicate-name'
  | 'unknown-field'
  | 'invalid-value'
  | (string & {});

export interface McpConfigWarning {
  id?: string;
  /** Configuration file the warning belongs to */
  file: string;
  /** Path to the field inside the file, for example `mcpServers.git.env` */
  path?: string;
  kind: McpConfigWarningKind;
  message: string;
  serverName?: string;
}

/** Value of one settings field: text for `secret`, `text`, `url` and `select`, a boolean for `switch` */
export type McpServerSettingValue = string | boolean;

/** Settings values keyed by field `id` */
export type McpServerSettingValues = Record<string, McpServerSettingValue>;

interface McpServerSettingFieldBase {
  /** Key of the value in `McpServerSettingValues` */
  id: string;
  /** Field label */
  label: string;
  /** Help text under the field */
  description?: string;
  /** Saving is blocked while the field is empty; ignored by `switch` */
  required?: boolean;
  /** Shows the field read-only */
  disabled?: boolean;
}

export interface McpServerSecretSettingField extends McpServerSettingFieldBase {
  /** Masked input with a show and hide button, for API keys and tokens; the value is saved as typed */
  type: 'secret';
  /** Placeholder while no secret is stored; a stored secret shows `labels.settingsSecretStored` instead */
  placeholder?: string;
  /** A secret is already saved on your side: pass `''` as its value, the field says so, and an empty value passes `required` and reaches `onSave` as `''`, meaning keep the stored one */
  stored?: boolean;
}

export interface McpServerTextSettingField extends McpServerSettingFieldBase {
  /** One-line text input; the value is saved trimmed */
  type: 'text';
  placeholder?: string;
}

export interface McpServerUrlSettingField extends McpServerSettingFieldBase {
  /** Address input with a fixed scheme in front and a check mark once the address is valid; the value is saved without `prefix`, and an address typed with another `http://` or `https://` scheme keeps it, for example `http://localhost:3000/mcp` */
  type: 'url';
  placeholder?: string;
  /** Scheme shown in front of the input, `https://` by default */
  prefix?: string;
}

export interface McpServerSelectSettingField extends McpServerSettingFieldBase {
  /** Dropdown of fixed options, for example a time zone or a region */
  type: 'select';
  options: { value: string; label: string }[];
  placeholder?: string;
  /** Lets the person type to filter options, for long lists */
  searchable?: boolean;
}

export interface McpServerSwitchSettingField extends McpServerSettingFieldBase {
  /** On and off option with its label on the left and the switch on the right */
  type: 'switch';
}

export type McpServerSettingField =
  | McpServerSecretSettingField
  | McpServerTextSettingField
  | McpServerUrlSettingField
  | McpServerSelectSettingField
  | McpServerSwitchSettingField;

export interface McpServerSettingsSection {
  /** Stable section id */
  id: string;
  /** Section heading; leave it out for a section of one field, whose label then reads as the heading */
  title?: string;
  /** Help text under the heading */
  description?: string;
  fields: McpServerSettingField[];
}

export interface McpServerSettings {
  /** Sections of the form, separated by dividers, in order */
  sections: McpServerSettingsSection[];
  /** Saved values keyed by field id; the form edits a draft over them and resets after a save */
  values: McpServerSettingValues;
  /** Saves the whole normalized form; a rejection keeps the draft and shows the message */
  onSave: (values: McpServerSettingValues) => void | Promise<void>;
}
