export type MemoryScope = 'user' | 'project' | 'local' | 'agent';

export interface MemoryFile {
  /** Stable file id */
  id: string;
  /** Where the memory applies */
  scope: MemoryScope;
  /** File path shown to the user, for example `~/.agent/AGENTS.md` */
  path: string;
  /** Markdown content of the file */
  content: string;
  /** Last modification time as an ISO string */
  updatedAt?: string;
  /** Name of the agent the memory belongs to, for `agent` files */
  agentName?: string;
}

export interface MemoryFact {
  /** Stable fact id */
  id: string;
  /** The remembered sentence, for example `Prefers TypeScript examples` */
  text: string;
  /** Where the fact came from, shown before the date, for example `From chat` or `You added` */
  source?: string;
  /** When the fact was remembered, as an ISO string */
  createdAt?: string;
  /** Group heading and filter tab, for example `Preferences`; facts without one go under `labels.otherCategory` when others have one */
  category?: string;
  /** The agent keeps the fact but does not use it; the sentence takes the muted text color and the row shows a Paused badge */
  paused?: boolean;
}
