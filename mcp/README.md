# @sinups/ai-kit-mcp

MCP server for [AI UI Kit](https://sinups.github.io/ai-kit). A coding assistant connected to it can search the components of `@sinups/ai-kit`, read their docs and props, and fetch their source.

## Connect

Claude Code:

```bash
claude mcp add ai-kit -- npx -y @sinups/ai-kit-mcp
```

Cursor (`.cursor/mcp.json`), VS Code (`.vscode/mcp.json`, key `servers` instead of `mcpServers`) and other clients:

```json
{
  "mcpServers": {
    "ai-kit": { "command": "npx", "args": ["-y", "@sinups/ai-kit-mcp"] }
  }
}
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.ai-kit]
command = "npx"
args = ["-y", "@sinups/ai-kit-mcp"]
```

## Tools

| Tool | Returns |
| --- | --- |
| `list_components` | Every component with its group and a one-line description; `group` narrows it to one group |
| `search_components` | The components that match a description of the UI you need, best first |
| `get_component` | Import line, install command, usage, notes, examples, every prop, and when to use it, keyboard, accessibility and motion notes |
| `get_source` | The component's source file as it ships in the package |

All tools are read-only. The server reads the component registry the docs site publishes (`/r/index.json` and `/r/<slug>.json`), so its answers match the published docs. Set `AI_KIT_DOCS_URL` to read another copy of the site, for example a local one.

Requires Node 18 or later. No dependencies.
