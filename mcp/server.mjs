#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';
import { validateAiKitLook } from './look-validator.mjs';

const manifest = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const DOCS_URL = (process.env.AI_KIT_DOCS_URL ?? 'https://sinups.github.io/ai-kit').replace(
  /\/+$/,
  ''
);
const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const STRUCTURED_SINCE = '2025-06-18';

let protocolVersion = SUPPORTED_VERSIONS[0];

const cache = new Map();

async function fetchJson(path) {
  if (!cache.has(path)) {
    const request = fetch(`${DOCS_URL}${path}`).then(async (response) => {
      if (!response.ok) {
        throw new Error(`${DOCS_URL}${path} answered ${response.status}`);
      }
      return response.json();
    });
    cache.set(path, request);
    request.catch(() => cache.delete(path));
  }
  return cache.get(path);
}

const getIndex = () => fetchJson('/r/index.json');
const getLookDocument = () => fetchJson('/r/look.json');

async function resolveItem(name) {
  const index = await getIndex();
  const wanted = String(name).trim().toLowerCase().replace(/\s+/g, '');
  return index.items.find(
    (item) =>
      item.name.toLowerCase() === wanted ||
      item.slug === wanted ||
      item.slug.replace(/-/g, '') === wanted
  );
}

function score(item, terms) {
  const name = item.name.toLowerCase();
  const haystack = `${item.slug} ${item.group} ${item.description}`.toLowerCase();
  let total = 0;
  for (const term of terms) {
    if (name === term) total += 10;
    else if (name.includes(term)) total += 5;
    if (haystack.includes(term)) total += 2;
  }
  return total;
}

const summaryItem = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    slug: { type: 'string' },
    group: { type: 'string' },
    description: { type: 'string' },
    url: { type: 'string' },
  },
  required: ['name', 'slug', 'group', 'description', 'url'],
};

const listOutput = {
  type: 'object',
  properties: { items: { type: 'array', items: summaryItem } },
  required: ['items'],
};

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const TOOLS = [
  {
    name: 'list_components',
    title: 'List components',
    description:
      'Lists every component of @sinups/ai-kit with its group and a one-line description. Pass group to list one group, for example "Tools" or "MCP".',
    inputSchema: {
      type: 'object',
      properties: { group: { type: 'string', description: 'Group title, case-insensitive' } },
      additionalProperties: false,
    },
    outputSchema: listOutput,
    async run({ group }) {
      const index = await getIndex();
      const items = group
        ? index.items.filter((item) => item.group.toLowerCase() === String(group).toLowerCase())
        : index.items;
      return { items: items.map(toSummary) };
    },
  },
  {
    name: 'search_components',
    title: 'Search components',
    description:
      'Finds components of @sinups/ai-kit by what they do, for example "approval before a tool runs" or "model picker". Returns the best matches first.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words describing the UI you need' },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          description: 'Most results to return, 10 by default',
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
    outputSchema: listOutput,
    async run({ query, limit = 10 }) {
      const terms = String(query)
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((term) => term.length > 1);
      const index = await getIndex();
      const items = index.items
        .map((item) => ({ item, points: score(item, terms) }))
        .filter((entry) => entry.points > 0)
        .sort((a, b) => b.points - a.points)
        .slice(0, limit)
        .map((entry) => toSummary(entry.item));
      return { items };
    },
  },
  {
    name: 'get_component',
    title: 'Get component docs',
    description:
      'Returns the docs of one component: import line, install command, usage code, every code block with its title (the data model among them), notes, examples, every prop with its type and default, when to use it, keyboard, accessibility and motion notes, a ready task prompt, and links to light and dark screenshots of its preview. Use the props listed here and no others.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Component name or slug, for example "ToolApprovalCard"',
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        slug: { type: 'string' },
        group: { type: 'string' },
        description: { type: 'string' },
        url: { type: 'string' },
        import: { type: 'string' },
        install: { type: 'string' },
        usage: { type: 'string' },
        codeBlocks: { type: 'array', items: { type: 'object' } },
        notes: { type: 'array', items: { type: 'object' } },
        examples: { type: 'array', items: { type: 'object' } },
        props: { type: 'array', items: { type: 'object' } },
        guide: { type: 'object' },
        prompt: { type: 'string' },
        preview: {
          type: 'object',
          properties: { light: { type: 'string' }, dark: { type: 'string' } },
        },
        hasSource: { type: 'boolean' },
      },
      required: [
        'name',
        'slug',
        'group',
        'description',
        'url',
        'import',
        'install',
        'props',
        'hasSource',
      ],
    },
    async run({ name }) {
      const item = await loadItem(name);
      const {
        source,
        json: _json,
        package: _package,
        version: _version,
        peerDependencies: _peers,
        ...docs
      } = item;
      return { ...docs, hasSource: Boolean(source) };
    },
  },
  {
    name: 'get_source',
    title: 'Get component source',
    description:
      'Returns the source file of one component as it ships in the package, for reading how it works. Import the component from @sinups/ai-kit instead of copying the file.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Component name or slug' } },
      required: ['name'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: { name: { type: 'string' }, path: { type: 'string' }, code: { type: 'string' } },
      required: ['name', 'path', 'code'],
    },
    async run({ name }) {
      const item = await loadItem(name);
      if (!item.source) {
        throw new ToolError(`${item.name} has no published source file.`);
      }
      return { name: item.name, path: `package/src/${item.source.path}`, code: item.source.code };
    },
  },
  {
    name: 'get_look_schema',
    title: 'Get the look schema',
    description:
      'Returns what is needed to write a custom look of @sinups/ai-kit (an AiKitLookConfig passed to AiKitProvider looks). By default the guide: the fields, every --ae-* token with its kind, group and description, the allowed accents, radii, densities and built-in looks, the rules, which value wins, what is not supported, a complete example and how to apply it. part "schema" returns the JSON Schema of the config instead, for structured output or an editor; it is large and repeats the token descriptions. part "all" returns both. Read the guide before writing a look, then check the look with validate_look.',
    inputSchema: {
      type: 'object',
      properties: {
        part: {
          type: 'string',
          enum: ['guide', 'schema', 'all'],
          description: 'Which part to return, "guide" by default',
        },
      },
      additionalProperties: false,
    },
    compact: true,
    outputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        url: { type: 'string' },
        description: { type: 'string' },
        fields: { type: 'array', items: { type: 'object' } },
        looks: { type: 'array', items: { type: 'string' } },
        accents: { type: 'array', items: { type: 'string' } },
        radii: { type: 'array', items: { type: 'string' } },
        densities: { type: 'array', items: { type: 'string' } },
        keyframes: { type: 'array', items: { type: 'string' } },
        maxDurationMs: { type: 'number' },
        rules: { type: 'array', items: { type: 'string' } },
        precedence: { type: 'array', items: { type: 'string' } },
        steps: { type: 'array', items: { type: 'string' } },
        unsupported: { type: 'array', items: { type: 'string' } },
        example: { type: 'object' },
        apply: { type: 'object' },
        tokens: { type: 'array', items: { type: 'object' } },
        schema: { type: 'object' },
      },
    },
    async run({ part = 'guide' }) {
      const {
        prompt: _prompt,
        json: _json,
        package: _package,
        version: _version,
        schema,
        ...guide
      } = await getLookDocument();
      if (part === 'schema') {
        return { schema };
      }
      return part === 'all' ? { ...guide, schema } : guide;
    },
  },
  {
    name: 'validate_look',
    title: 'Validate a look',
    description:
      'Checks a custom look of @sinups/ai-kit with validateAiKitLook, the validator AiKitProvider runs on its looks prop. Returns valid and issues, one line per problem, each starting with the field. Fix every issue and call it again until issues is empty; a look with issues is ignored by the provider.',
    inputSchema: {
      type: 'object',
      properties: {
        look: { type: 'object', description: 'The look as a JSON object, an AiKitLookConfig' },
      },
      required: ['look'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        valid: { type: 'boolean' },
        issues: { type: 'array', items: { type: 'string' } },
      },
      required: ['valid', 'issues'],
    },
    async run({ look }) {
      const { issues } = validateAiKitLook(look);
      return { valid: issues.length === 0, issues };
    },
  },
];

class ToolError extends Error {}

class InvalidParams extends Error {}

const PROMPTS = [
  {
    name: 'use_component',
    title: 'Use an AI UI Kit component',
    description:
      'The task prompt for adding one component of @sinups/ai-kit to a project: what it is, where its docs are, install and import, a starting example and the rules to follow.',
    arguments: [
      {
        name: 'name',
        description: 'Component name or slug, for example "AgentStatus"',
        required: true,
      },
    ],
    async run({ name }) {
      const entry = await resolveItem(name);
      if (!entry) {
        throw new InvalidParams(
          `No component named "${name}". Call search_components or list_components to find it.`
        );
      }
      const item = await fetchJson(`/r/${entry.slug}.json`);
      const text =
        item.prompt ??
        [
          `Add ${item.name} from ${item.package} to this project.`,
          '',
          item.description,
          '',
          item.import,
          item.install,
        ].join('\n');
      return {
        description: `Add ${item.name} from ${item.package} to this project`,
        messages: [{ role: 'user', content: { type: 'text', text } }],
      };
    },
  },
  {
    name: 'create_look',
    title: 'Create a custom look',
    description:
      'The task prompt for writing a custom look of @sinups/ai-kit as data: read the schema, write the AiKitLookConfig, check it with validate_look and repeat until no issues remain, then apply it through AiKitProvider.',
    arguments: [
      {
        name: 'description',
        description:
          'What the look should be, for example "warm paper, serif type, round corners" or the brand colors to match',
        required: true,
      },
      {
        name: 'name',
        description: 'Name of the look: lowercase letters, digits and dashes, for example "paper"',
        required: false,
      },
      {
        name: 'extends',
        description: 'Built-in look to start from: "default" or "modern"',
        required: false,
      },
    ],
    async run({ description, name, extends: base }) {
      const document = await getLookDocument();
      if (base !== undefined && !document.looks.includes(base)) {
        throw new InvalidParams(`"extends" must be one of: ${document.looks.join(', ')}`);
      }
      const brief = [
        `The look to write: ${description.trim()}`,
        ...(name === undefined ? [] : [`Name it "${name.trim()}".`]),
        ...(base === undefined ? [] : [`Start from the built-in look "${base}" (extends).`]),
      ];
      return {
        description: 'Write a custom look for @sinups/ai-kit and validate it',
        messages: [
          {
            role: 'user',
            content: { type: 'text', text: [document.prompt, '', ...brief].join('\n') },
          },
        ],
      };
    },
  },
];

function describePrompt({ run: _run, title, ...prompt }) {
  return structured() ? { ...prompt, title } : prompt;
}

async function getPrompt(params) {
  const prompt = PROMPTS.find((candidate) => candidate.name === params?.name);
  if (!prompt) {
    throw new InvalidParams(`Unknown prompt: ${params?.name}`);
  }
  const args = params.arguments ?? {};
  if (args === null || typeof args !== 'object' || Array.isArray(args)) {
    throw new InvalidParams('arguments must be an object');
  }
  for (const [key, value] of Object.entries(args)) {
    if (!prompt.arguments.some((argument) => argument.name === key)) {
      throw new InvalidParams(`unknown argument "${key}"`);
    }
    if (typeof value !== 'string') {
      throw new InvalidParams(`"${key}" must be a string`);
    }
  }
  for (const argument of prompt.arguments) {
    if (argument.required && !args[argument.name]?.trim()) {
      throw new InvalidParams(`missing required argument "${argument.name}"`);
    }
  }
  return prompt.run(args);
}

function toSummary(item) {
  return {
    name: item.name,
    slug: item.slug,
    group: item.group,
    description: item.description,
    url: item.url,
  };
}

async function loadItem(name) {
  const entry = await resolveItem(name);
  if (!entry) {
    throw new ToolError(
      `No component named "${name}". Call search_components or list_components to find it.`
    );
  }
  return fetchJson(`/r/${entry.slug}.json`);
}

function validate(schema, args) {
  if (args === null || typeof args !== 'object' || Array.isArray(args)) {
    throw new InvalidParams('arguments must be an object');
  }
  for (const key of schema.required ?? []) {
    if (args[key] === undefined) {
      throw new InvalidParams(`missing required argument "${key}"`);
    }
  }
  for (const [key, value] of Object.entries(args)) {
    const property = schema.properties?.[key];
    if (!property) {
      throw new InvalidParams(`unknown argument "${key}"`);
    }
    if (property.type === 'string' && typeof value !== 'string') {
      throw new InvalidParams(`"${key}" must be a string`);
    }
    if (property.enum && !property.enum.includes(value)) {
      throw new InvalidParams(`"${key}" must be one of: ${property.enum.join(', ')}`);
    }
    if (
      property.type === 'object' &&
      (value === null || typeof value !== 'object' || Array.isArray(value))
    ) {
      throw new InvalidParams(`"${key}" must be an object`);
    }
    if (property.type === 'integer') {
      const outOfRange =
        !Number.isInteger(value) ||
        (property.minimum !== undefined && value < property.minimum) ||
        (property.maximum !== undefined && value > property.maximum);
      if (outOfRange) {
        throw new InvalidParams(
          `"${key}" must be an integer from ${property.minimum} to ${property.maximum}`
        );
      }
    }
  }
}

const structured = () => protocolVersion >= STRUCTURED_SINCE;

function describeTool({ run: _run, compact: _compact, outputSchema, title, ...tool }) {
  const annotations = { title, ...READ_ONLY };
  return structured() ? { ...tool, title, outputSchema, annotations } : { ...tool, annotations };
}

async function callTool(params) {
  const tool = TOOLS.find((candidate) => candidate.name === params?.name);
  if (!tool) {
    throw new InvalidParams(`Unknown tool: ${params?.name}`);
  }
  const args = params.arguments ?? {};
  validate(tool.inputSchema, args);
  try {
    const result = await tool.run(args);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, tool.compact ? 0 : 2) }],
      ...(structured() ? { structuredContent: result } : {}),
    };
  } catch (error) {
    return {
      content: [{ type: 'text', text: error instanceof Error ? error.message : String(error) }],
      isError: true,
    };
  }
}

async function handle(message) {
  const { id, method, params } = message;
  const isRequest = id !== undefined && id !== null;
  try {
    let result;
    switch (method) {
      case 'initialize': {
        const requested = params?.protocolVersion;
        protocolVersion = SUPPORTED_VERSIONS.includes(requested)
          ? requested
          : SUPPORTED_VERSIONS[0];
        result = {
          protocolVersion,
          capabilities: { tools: { listChanged: false }, prompts: { listChanged: false } },
          serverInfo: { name: manifest.name, title: 'AI UI Kit', version: manifest.version },
          instructions:
            'Components of @sinups/ai-kit, a Mantine UI kit for agent products. Find a component with search_components, read get_component before using it (the use_component prompt gives the whole task in one message), import it from "@sinups/ai-kit" and use only the props it lists. For a custom look (a style of the whole kit as data), read get_look_schema, write the AiKitLookConfig and call validate_look until it returns no issues; the create_look prompt gives that task in one message.',
        };
        break;
      }
      case 'ping':
        result = {};
        break;
      case 'tools/list':
        result = { tools: TOOLS.map(describeTool) };
        break;
      case 'tools/call':
        result = await callTool(params);
        break;
      case 'prompts/list':
        result = { prompts: PROMPTS.map(describePrompt) };
        break;
      case 'prompts/get':
        result = await getPrompt(params);
        break;
      default:
        if (!isRequest) return null;
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        };
    }
    return isRequest ? { jsonrpc: '2.0', id, result } : null;
  } catch (error) {
    if (!isRequest) return null;
    const code = error instanceof InvalidParams ? -32602 : -32603;
    return {
      jsonrpc: '2.0',
      id,
      error: { code, message: error instanceof Error ? error.message : String(error) },
    };
  }
}

function send(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

const lines = createInterface({ input: process.stdin });

lines.on('line', async (line) => {
  if (!line.trim()) return;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }
  if (Array.isArray(message)) {
    const replies = (await Promise.all(message.map(handle))).filter(Boolean);
    if (replies.length > 0) send(replies);
    return;
  }
  if (message === null || typeof message !== 'object' || message.jsonrpc !== '2.0') {
    send({
      jsonrpc: '2.0',
      id: message?.id ?? null,
      error: { code: -32600, message: 'Invalid Request' },
    });
    return;
  }
  const reply = await handle(message);
  if (reply) send(reply);
});
