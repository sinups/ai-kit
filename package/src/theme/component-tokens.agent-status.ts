import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const token = (kind: AeComponentTokenMeta['kind'], description: string) =>
  ({ component: 'AgentStatus', kind, description }) satisfies AeComponentTokenMeta;

export const AGENT_STATUS_COMPONENT_TOKENS = {
  'agent-status-letter-spacing': token(
    'length',
    'Letter spacing of the working line and of the pill, normal by default'
  ),
  'agent-status-muted-color': token(
    'color',
    'Colour of the label, time, tokens and Stop while working, and of the time and tokens on the stalled plate'
  ),
  'agent-status-pill-radius': token('length', 'Corner radius of the pill variant'),
  'agent-status-pill-bg': token('color', 'Background of the pill variant while it is not stalled'),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const AGENT_STATUS_TOKEN_FILES: AeComponentTokenFiles = {
  AgentStatus: {
    prefix: 'agent-status-',
    files: ['AgentStatus/AgentStatus.module.css'],
  },
};
