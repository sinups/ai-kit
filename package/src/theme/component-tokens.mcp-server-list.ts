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
    description:
      'Deprecated alias of `--ae-entity-list-create-border` for the Add server button; set the shared token instead',
  },
  'mcp-server-list-add-bg': {
    component: 'McpServerList',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-bg` for the Add server button; set the shared token instead',
  },
  'mcp-server-list-add-color': {
    component: 'McpServerList',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-color` for the Add server button; set the shared token instead',
  },
  'mcp-server-list-add-hover-bg': {
    component: 'McpServerList',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-hover-bg` for the Add server button; set the shared token instead',
  },
  'mcp-server-list-add-shadow': {
    component: 'McpServerList',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow` for the Add server button; set the shared token instead',
  },
  'mcp-server-list-add-shadow-hover': {
    component: 'McpServerList',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow-hover` for the Add server button; set the shared token instead',
  },
  'mcp-server-list-icon-color': {
    component: 'McpServerList',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-icon-tile-color` for the transport icon of a server row; set the shared token instead',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const MCP_SERVER_LIST_TOKEN_FILES: AeComponentTokenFiles = {
  McpServerList: {
    prefix: 'mcp-server-list-',
    files: ['mcp/Mcp.module.css', 'mcp/McpServerList.tsx'],
    shared: [
      'entity-list-create-border',
      'entity-list-create-bg',
      'entity-list-create-color',
      'entity-list-create-hover-bg',
      'entity-list-create-shadow',
      'entity-list-create-shadow-hover',
    ],
  },
};
