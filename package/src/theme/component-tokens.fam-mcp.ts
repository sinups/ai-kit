import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_MCP_COMPONENT_TOKENS = {
  'mcp-server-detail-settings-divider-inset': {
    component: 'McpServerDetail',
    kind: 'length',
    description:
      'Inline margin of the dividers between sections of the `settings` form; a negative value lets them reach the edges of a padded card. The `settingsDividerInset` prop sets it on the form and wins over a look',
  },
  'mcp-server-detail-settings-section-padding-block': {
    component: 'McpServerDetail',
    kind: 'length',
    description: 'Space above and below the fields of each section of the `settings` form',
  },
  'mcp-server-detail-tile-display': {
    component: 'McpServerDetail',
    kind: 'other',
    description: 'Display of the transport tile next to the server name, none to hide it',
  },
  'mcp-server-detail-tile-icon-size': {
    component: 'McpServerDetail',
    kind: 'length',
    description: 'Size of the transport glyph on the tile next to the server name',
  },
  'mcp-server-detail-icon-color': {
    component: 'McpServerDetail',
    kind: 'color',
    description:
      'Color of the transport glyph on the tile next to the server name and of the tool, resource and prompt row icons',
  },
  'mcp-server-detail-tile-size': {
    component: 'McpServerDetail',
    kind: 'length',
    description: 'Width and height of the transport tile next to the server name',
  },
  'mcp-server-detail-tile-radius': {
    component: 'McpServerDetail',
    kind: 'length',
    description: 'Corner radius of the transport tile next to the server name',
  },
  'mcp-server-detail-title-font-size': {
    component: 'McpServerDetail',
    kind: 'length',
    description: 'Font size of the server name in the server detail',
  },
  'mcp-server-detail-title-line-height': {
    component: 'McpServerDetail',
    kind: 'length',
    description: 'Line height of the server name in the server detail',
  },
  'mcp-server-detail-transport-glyph-display': {
    component: 'McpServerDetail',
    kind: 'other',
    description:
      'Display of the transport glyph inside the transport badge under the server name, none when the tile already shows it',
  },
  'mcp-server-detail-tool-badges-max-width': {
    component: 'McpServerDetail',
    kind: 'length',
    description:
      'Maximum width of the annotation badges of a tool row in a row narrower than 20rem; the badges wrap inside it so the tool name keeps the rest, none keeps them on one line',
  },
  'mcp-tool-detail-title-font-size': {
    component: 'McpToolDetail',
    kind: 'length',
    description: 'Font size of the tool name in the tool detail',
  },
  'mcp-tool-detail-title-line-height': {
    component: 'McpToolDetail',
    kind: 'length',
    description: 'Line height of the tool name in the tool detail',
  },
  'mcp-tool-detail-section-font-size': {
    component: 'McpToolDetail',
    kind: 'length',
    description: 'Font size of the Input and Output headings of the tool detail',
  },
  'mcp-tool-detail-section-line-height': {
    component: 'McpToolDetail',
    kind: 'length',
    description: 'Line height of the Input and Output headings of the tool detail',
  },
  'mcp-tool-detail-section-letter-spacing': {
    component: 'McpToolDetail',
    kind: 'length',
    description: 'Letter spacing of the Input and Output headings of the tool detail',
  },
  'mcp-tool-detail-section-transform': {
    component: 'McpToolDetail',
    kind: 'other',
    description: 'Text transform of the Input and Output headings, uppercase for an eyebrow',
  },
  'mcp-tool-detail-try-border': {
    component: 'McpToolDetail',
    kind: 'other',
    description: 'Border of the Try tool button, a surface ring in Modern',
  },
  'mcp-tool-detail-try-bg': {
    component: 'McpToolDetail',
    kind: 'color',
    description: 'Background of the Try tool button',
  },
  'mcp-tool-detail-try-color': {
    component: 'McpToolDetail',
    kind: 'color',
    description: 'Text and icon color of the Try tool button',
  },
  'mcp-tool-detail-try-hover-bg': {
    component: 'McpToolDetail',
    kind: 'color',
    description: 'Background of the Try tool button on hover',
  },
  'mcp-tool-detail-try-shadow': {
    component: 'McpToolDetail',
    kind: 'shadow',
    description: 'Shadow of the Try tool button',
  },
  'mcp-tool-detail-try-shadow-hover': {
    component: 'McpToolDetail',
    kind: 'shadow',
    description: 'Shadow of the Try tool button on hover',
  },
  'mcp-settings-summary-display': {
    component: 'McpSettingsPanel',
    kind: 'other',
    description:
      'Display of the connected count under the server list when withSummary is not set, none to hide it',
  },
  'mcp-settings-list-padding': {
    component: 'McpSettingsPanel',
    kind: 'length',
    description: 'Padding around the server list pane of the MCP settings panel',
  },
  'mcp-settings-detail-padding': {
    component: 'McpSettingsPanel',
    kind: 'length',
    description: 'Padding around the server and tool detail pane of the MCP settings panel',
  },
  'mcp-discovered-servers-padding': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Padding of the card that asks to approve discovered servers',
  },
  'mcp-discovered-servers-radius': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Corner radius of the card that asks to approve discovered servers',
  },
  'mcp-discovered-servers-border-color': {
    component: 'McpDiscoveredServers',
    kind: 'color',
    description: 'Border color of the card that asks to approve discovered servers',
  },
  'mcp-discovered-servers-bg': {
    component: 'McpDiscoveredServers',
    kind: 'color',
    description: 'Background of the card that asks to approve discovered servers',
  },
  'mcp-discovered-servers-shadow': {
    component: 'McpDiscoveredServers',
    kind: 'shadow',
    description: 'Shadow of the card that asks to approve discovered servers',
  },
  'mcp-discovered-servers-gap': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Space between the header, list and footer of the discovered servers card',
  },
  'mcp-discovered-servers-head-padding': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Padding of the title and warning at the top of the discovered servers card',
  },
  'mcp-discovered-servers-title-font-size': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Font size of the title of the discovered servers card',
  },
  'mcp-discovered-servers-title-line-height': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Line height of the title of the discovered servers card',
  },
  'mcp-discovered-servers-notice-padding': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Padding around the error alert of the discovered servers card',
  },
  'mcp-discovered-servers-list-padding': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Padding around Select all and the server rows of the discovered servers card',
  },
  'mcp-discovered-servers-rule-display': {
    component: 'McpDiscoveredServers',
    kind: 'other',
    description: 'Display of the lines under the header and above the footer, none to hide them',
  },
  'mcp-discovered-servers-foot-min-height': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Minimum height of the footer with the selection count and the buttons',
  },
  'mcp-discovered-servers-foot-min-height-touch': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Minimum height of the footer of the discovered servers card on touch screens',
  },
  'mcp-discovered-servers-foot-padding': {
    component: 'McpDiscoveredServers',
    kind: 'length',
    description: 'Padding of the footer with the selection count and the buttons',
  },
  'mcp-discovered-servers-reject-border': {
    component: 'McpDiscoveredServers',
    kind: 'other',
    description: 'Border of the Reject button',
  },
  'mcp-discovered-servers-reject-bg': {
    component: 'McpDiscoveredServers',
    kind: 'color',
    description: 'Background of the Reject button',
  },
  'mcp-discovered-servers-reject-color': {
    component: 'McpDiscoveredServers',
    kind: 'color',
    description: 'Text and icon color of the Reject button',
  },
  'mcp-discovered-servers-reject-hover-bg': {
    component: 'McpDiscoveredServers',
    kind: 'color',
    description: 'Background of the Reject button on hover and press',
  },
  'mcp-discovered-servers-reject-shadow': {
    component: 'McpDiscoveredServers',
    kind: 'shadow',
    description: 'Shadow of the Reject button',
  },
  'mcp-discovered-servers-reject-shadow-hover': {
    component: 'McpDiscoveredServers',
    kind: 'shadow',
    description: 'Shadow of the Reject button on hover',
  },
  'mcp-config-warnings-title-color': {
    component: 'McpConfigWarnings',
    kind: 'color',
    description: 'Color of the line that counts configuration warnings',
  },
  'mcp-config-warnings-group-padding-block': {
    component: 'McpConfigWarnings',
    kind: 'length',
    description: 'Top and bottom padding of the group of warnings of one file',
  },
  'mcp-config-warnings-group-padding-inline': {
    component: 'McpConfigWarnings',
    kind: 'length',
    description: 'Start and end padding of the group of warnings of one file',
  },
  'mcp-config-warnings-group-border-width': {
    component: 'McpConfigWarnings',
    kind: 'length',
    description: 'Width of the warning-colored edge at the start of a file group',
  },
  'mcp-config-warnings-group-radius': {
    component: 'McpConfigWarnings',
    kind: 'length',
    description: 'Corner radius of the group of warnings of one file',
  },
  'mcp-config-warnings-group-bg': {
    component: 'McpConfigWarnings',
    kind: 'color',
    description: 'Background of the group of warnings of one file',
  },
  'mcp-config-warnings-group-shadow': {
    component: 'McpConfigWarnings',
    kind: 'shadow',
    description: 'Inset ring around the group of warnings of one file',
  },
  'mcp-config-warnings-badge-bg': {
    component: 'McpConfigWarnings',
    kind: 'color',
    description: 'Background of the warning count and warning kind badges',
  },
  'mcp-config-warnings-badge-color': {
    component: 'McpConfigWarnings',
    kind: 'color',
    description: 'Text color of the warning count and warning kind badges',
  },
  'mcp-annotation-read-only-bg': {
    component: 'McpToolAnnotationBadges',
    kind: 'color',
    description: 'Background of the read-only badge of an MCP tool',
  },
  'mcp-annotation-read-only-color': {
    component: 'McpToolAnnotationBadges',
    kind: 'color',
    description: 'Text color of the read-only badge of an MCP tool',
  },
  'mcp-annotation-destructive-bg': {
    component: 'McpToolAnnotationBadges',
    kind: 'color',
    description: 'Background of the destructive badge of an MCP tool',
  },
  'mcp-annotation-destructive-color': {
    component: 'McpToolAnnotationBadges',
    kind: 'color',
    description: 'Text color of the destructive badge of an MCP tool',
  },
  'mcp-annotation-open-world-bg': {
    component: 'McpToolAnnotationBadges',
    kind: 'color',
    description: 'Background of the open world badge of an MCP tool',
  },
  'mcp-annotation-open-world-color': {
    component: 'McpToolAnnotationBadges',
    kind: 'color',
    description: 'Text color of the open world badge of an MCP tool',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_MCP_TOKEN_FILES: AeComponentTokenFiles = {
  McpServerDetail: {
    prefix: 'mcp-server-detail-',
    files: ['mcp/McpServerDetail.module.css'],
  },
  McpToolDetail: {
    prefix: 'mcp-tool-detail-',
    files: ['mcp/McpToolDetail.module.css'],
  },
  McpSettingsPanel: {
    prefix: 'mcp-settings-',
    files: ['mcp/McpSettingsPanel.module.css'],
  },
  McpDiscoveredServers: {
    prefix: 'mcp-discovered-servers-',
    files: ['mcp/McpDiscoveredServers.module.css'],
  },
  McpConfigWarnings: {
    prefix: 'mcp-config-warnings-',
    files: ['mcp/McpConfigWarnings.module.css'],
  },
  McpToolAnnotationBadges: {
    prefix: 'mcp-annotation-',
    files: ['mcp/McpToolAnnotationBadges.module.css'],
  },
};
