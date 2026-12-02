#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const DOCS_URL = (process.env.AI_KIT_DOCS_URL ?? 'https://sinups.github.io/ai-kit').replace(/\/+$/, '');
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

async function resolveItem(name) {
  const index = await getIndex();
  const wanted = String(name).trim().toLowerCase().replace(/\s+/g, '');
  return index.items.find(
    (item) => item.name.toLowerCase() === wanted || item.slug === wanted || item.slug.replace(/-/g, '') === wanted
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
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Most results to return, 10 by default' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    outputSchema: listOutput,
    async run({ query, limit = 10 }) {
      const terms = String(query).toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 1);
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
      'Returns the docs of one component: import line, install command, usage code, notes, examples, every prop with its type and default, and when to use it, keyboard, accessibility and motion notes. Use the props listed here and no others.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Component name or slug, for example "ToolApprovalCard"' } },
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
        notes: { type: 'array', items: { type: 'object' } },
        examples: { type: 'array', items: { type: 'object' } },
        props: { type: 'array', items: { type: 'object' } },
        guide: { type: 'object' },
        hasSource: { type: 'boolean' },
      },
      required: ['name', 'slug', 'group', 'description', 'url', 'import', 'install', 'props', 'hasSource'],
    },
    async run({ name }) {
      const item = await loadItem(name);
      const { source, json: _json, package: _package, version: _version, peerDependencies: _peers, ...docs } = item;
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
];

class ToolError extends Error {}

class InvalidParams extends Error {}

function toSummary(item) {
  return { name: item.name, slug: item.slug, group: item.group, description: item.description, url: item.url };
}

async function loadItem(name) {
  const entry = await resolveItem(name);
  if (!entry) {
    throw new ToolError(`No component named "${name}". Call search_components or list_components to find it.`);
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
    if (property.type === 'integer') {
      const outOfRange =
        !Number.isInteger(value) ||
        (property.minimum !== undefined && value < property.minimum) ||
        (property.maximum !== undefined && value > property.maximum);
      if (outOfRange) {
        throw new InvalidParams(`"${key}" must be an integer from ${property.minimum} to ${property.maximum}`);
      }
    }
  }
}

const structured = () => protocolVersion >= STRUCTURED_SINCE;

function describeTool({ run: _run, outputSchema, title, ...tool }) {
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
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      ...(structured() ? { structuredContent: result } : {}),
    };
  } catch (error) {
    return { content: [{ type: 'text', text: error instanceof Error ? error.message : String(error) }], isError: true };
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
        protocolVersion = SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0];
        result = {
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: manifest.name, title: 'AI UI Kit', version: manifest.version },
          instructions:
            'Components of @sinups/ai-kit, a Mantine UI kit for agent products. Find a component with search_components, read get_component before using it, import it from "@sinups/ai-kit" and use only the props it lists.',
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
      default:
        if (!isRequest) return null;
        return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
    }
    return isRequest ? { jsonrpc: '2.0', id, result } : null;
  } catch (error) {
    if (!isRequest) return null;
    const code = error instanceof InvalidParams ? -32602 : -32603;
    return { jsonrpc: '2.0', id, error: { code, message: error instanceof Error ? error.message : String(error) } };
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
    send({ jsonrpc: '2.0', id: message?.id ?? null, error: { code: -32600, message: 'Invalid Request' } });
    return;
  }
  const reply = await handle(message);
  if (reply) send(reply);
});
