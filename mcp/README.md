# @sinups/ai-kit-mcp

MCP server for [AI UI Kit](https://sinups.github.io/ai-kit). A coding assistant connected to it can search the components of `@sinups/ai-kit`, read their docs and props, fetch their source, and write and validate custom looks.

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
| `get_component` | Import line, install command, usage, notes, examples, every prop, when to use it, keyboard, accessibility and motion notes, a ready task prompt and links to light and dark screenshots |
| `get_source` | The component's source file as it ships in the package |
| `get_look_schema` | What is needed to write a custom look (`AiKitLookConfig`). By default the guide: the fields, every `--ae-*` token with its kind, group and description, the allowed accents, radii, densities and built-in looks, the rules, which value wins, a complete example and how to apply it. `part: "schema"` returns the JSON Schema of the config instead, `part: "all"` both |
| `validate_look` | `{ valid, issues }` for a look passed as `look`: one line per problem, each starting with the field. An invalid look is a result, not an error |

## Prompts

| Prompt | Argument | Returns |
| --- | --- | --- |
| `use_component` | `name` | The task for adding one component: what it is, docs, install, import, a starting example and the rules. The same text as the Copy prompt button on the docs page |
| `create_look` | `description`, optional `name` and `extends` | The task for writing a custom look: read the schema, write the config, call `validate_look` and repeat until no issues remain, then apply it through `AiKitProvider looks` |

All tools are read-only. The server reads the component registry the docs site publishes (`/r/index.json`, `/r/<slug>.json` and `/r/look.json`), so its answers match the published docs. Set `AI_KIT_DOCS_URL` to read another copy of the site, for example a local one.

`validate_look` runs offline. Its validator, `look-validator.mjs`, is `validateAiKitLook` of the kit bundled from `package/src/theme/ai-kit-look.ts` by `yarn mcp:validator`; `yarn check:mcp` (part of `yarn test`) fails when the bundle is behind the source. It checks a look against the kit version this server was published with, and the project can run the same check on its installed version: `validateAiKitLook(look).issues` from `@sinups/ai-kit`.

Requires Node 18 or later. No dependencies.
