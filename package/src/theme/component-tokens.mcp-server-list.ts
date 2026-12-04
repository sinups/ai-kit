import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const MCP_SERVER_LIST_COMPONENT_TOKENS = {
  'mcp-server-list-summary-padding': {
    component: 'McpServerList',
    kind: 'length',
    description: 'Padding around the line under the server list that counts connected servers',
  },
  'mcp-server-list-summary-border-width': {
    component: 'McpServerList',
    kind: 'length',
    description: 'Width of the line that separates the count of connected servers from the list',
  },
  'mcp-server-list-add-border': {
    component: 'McpServerList',
    kind: 'other',
    description: 'Border of the Add server button above the list',
  },
  'mcp-server-list-add-bg': {
    component: 'McpServerList',
    kind: 'color',
    description: 'Background of the Add server button above the list',
  },
  'mcp-server-list-add-color': {
    component: 'McpServerList',
    kind: 'color',
    description: 'Text color of the Add server button above the list',
  },
  'mcp-server-list-add-hover-bg': {
    component: 'McpServerList',
    kind: 'color',
    description: 'Background of the Add server button under the pointer',
  },
  'mcp-server-list-add-shadow': {
    component: 'McpServerList',
    kind: 'shadow',
    description: 'Shadow of the Add server button above the list',
  },
  'mcp-server-list-add-shadow-hover': {
    component: 'McpServerList',
    kind: 'shadow',
    description: 'Shadow of the Add server button under the pointer',
  },
  'mcp-server-list-icon-color': {
    component: 'McpServerList',
    kind: 'color',
    description: 'Color of the transport icon on the tile of a server row',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const MCP_SERVER_LIST_TOKEN_FILES: AeComponentTokenFiles = {
  McpServerList: {
    prefix: 'mcp-server-list-',
    files: ['mcp/Mcp.module.css', 'mcp/McpServerList.tsx'],
  },
};
