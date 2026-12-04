import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';

const ITEM = {
  name: 'ToolApprovalCard',
  slug: 'tool-approval-card',
  group: 'Tools',
  description: 'Ask before a tool call starts, in one card.',
  url: 'https://example.test/docs/tool-approval-card',
  json: 'https://example.test/r/tool-approval-card.json',
};

const LOOK = {
  name: 'paper',
  extends: 'modern',
  accent: 'indigo',
  tokens: {
    variables: { 'tool-radius': '12px' },
    light: { bg: '#fbf9f5', fg: '#2b2620' },
    dark: { bg: '#1c1a17', fg: '#efe9df' },
  },
};

const LOOK_DOCUMENT = {
  name: 'AiKitLookConfig',
  package: '@sinups/ai-kit',
  version: '0.0.0',
  url: 'https://example.test/docs/theming#custom-looks',
  json: 'https://example.test/r/look.json',
  description: 'A look is a named set of values for the kit.',
  fields: [{ name: 'name', type: 'string', required: true, description: 'The look name.' }],
  looks: ['default', 'modern'],
  accents: ['gray', 'indigo'],
  radii: ['sharp', 'default', 'round'],
  densities: ['default', 'compact'],
  keyframes: ['ae-appear'],
  maxDurationMs: 2000,
  rules: ['A look changes values, not structure.'],
  precedence: ['The host Mantine theme.'],
  steps: ['Validate the config.'],
  unsupported: ['Nested providers with different looks.'],
  example: LOOK,
  apply: { code: '<AiKitProvider looks={looks} look="paper" />', notes: [], validate: '' },
  prompt: 'Write a custom look for @sinups/ai-kit: an AiKitLookConfig object, plain JSON.',
  tokens: [
    { name: 'bg', group: 'surface', kind: 'color', description: 'Page.', perScheme: true },
  ],
  schema: { title: 'AiKitLookConfig', type: 'object' },
};

const FILES = {
  '/r/look.json': LOOK_DOCUMENT,
  '/r/index.json': { name: '@sinups/ai-kit', version: '0.0.0', items: [ITEM] },
  '/r/tool-approval-card.json': {
    ...ITEM,
    package: '@sinups/ai-kit',
    version: '0.0.0',
    import: 'import { ToolApprovalCard } from "@sinups/ai-kit";',
    install: 'npm install @sinups/ai-kit',
    peerDependencies: {},
    usage: '<ToolApprovalCard tool="search" />',
    notes: [],
    examples: [],
    props: [{ name: 'tool', type: 'string', required: true }],
    guide: {},
    prompt: 'Add ToolApprovalCard from @sinups/ai-kit to this project.',
    preview: {
      light: 'https://example.test/previews/tool-approval-card-light.jpg',
      dark: 'https://example.test/previews/tool-approval-card-dark.jpg',
    },
    source: { path: 'tools/ToolApprovalCard.tsx', code: 'export function ToolApprovalCard() {}' },
  },
};

let http;
let server;
let nextId = 0;
const pending = new Map();

function rpc(method, params) {
  const id = ++nextId;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
}

before(async () => {
  http = createServer((request, response) => {
    const body = FILES[request.url];
    response.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' });
    response.end(body ? JSON.stringify(body) : '{}');
  });
  await new Promise((resolve) => http.listen(0, '127.0.0.1', resolve));
  const { port } = http.address();
  server = spawn(process.execPath, [new URL('./server.mjs', import.meta.url).pathname], {
    env: { ...process.env, AI_KIT_DOCS_URL: `http://127.0.0.1:${port}` },
  });
  let buffer = '';
  server.stdout.on('data', (chunk) => {
    buffer += chunk;
    let newline;
    while ((newline = buffer.indexOf('\n')) >= 0) {
      const message = JSON.parse(buffer.slice(0, newline));
      buffer = buffer.slice(newline + 1);
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    }
  });
  await rpc('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'test', version: '0' },
  });
});

after(() => {
  server.kill();
  http.close();
});

test('lists read-only tools with output schemas', async () => {
  const { result } = await rpc('tools/list', {});
  assert.deepEqual(
    result.tools.map((tool) => tool.name),
    [
      'list_components',
      'search_components',
      'get_component',
      'get_source',
      'get_look_schema',
      'validate_look',
    ]
  );
  for (const tool of result.tools) {
    assert.deepEqual(tool.annotations, {
      title: tool.title,
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    });
    assert.equal(tool.inputSchema.type, 'object');
    assert.equal(tool.outputSchema.type, 'object');
  }
});

test('finds a component by what it does', async () => {
  const { result } = await rpc('tools/call', {
    name: 'search_components',
    arguments: { query: 'approval card' },
  });
  assert.equal(result.structuredContent.items[0].name, 'ToolApprovalCard');
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
});

test('returns docs and source by name or slug', async () => {
  const docs = await rpc('tools/call', {
    name: 'get_component',
    arguments: { name: 'tool-approval-card' },
  });
  assert.equal(docs.result.structuredContent.hasSource, true);
  assert.equal(docs.result.structuredContent.source, undefined);
  const source = await rpc('tools/call', {
    name: 'get_source',
    arguments: { name: 'ToolApprovalCard' },
  });
  assert.equal(source.result.structuredContent.path, 'package/src/tools/ToolApprovalCard.tsx');
});

test('reports an unknown component as a tool error', async () => {
  const { result } = await rpc('tools/call', {
    name: 'get_component',
    arguments: { name: 'Nope' },
  });
  assert.equal(result.isError, true);
});

test('rejects unknown tools and bad arguments as protocol errors', async () => {
  assert.equal((await rpc('tools/call', { name: 'nope', arguments: {} })).error.code, -32602);
  assert.equal(
    (await rpc('tools/call', { name: 'get_component', arguments: {} })).error.code,
    -32602
  );
  assert.equal(
    (await rpc('tools/call', { name: 'search_components', arguments: { query: 'x', limit: 0 } }))
      .error.code,
    -32602
  );
  assert.equal((await rpc('unknown/method', {})).error.code, -32601);
});

test('get_look_schema returns the guide by default and the schema on request', async () => {
  const { result } = await rpc('tools/call', { name: 'get_look_schema', arguments: {} });
  assert.equal(result.isError, undefined);
  const guide = result.structuredContent;
  assert.deepEqual(JSON.parse(result.content[0].text), guide);
  const {
    prompt: _prompt,
    json: _json,
    package: _package,
    version: _version,
    schema,
    ...expected
  } = LOOK_DOCUMENT;
  assert.deepEqual(guide, expected);

  const only = await rpc('tools/call', { name: 'get_look_schema', arguments: { part: 'schema' } });
  assert.deepEqual(only.result.structuredContent, { schema });

  const all = await rpc('tools/call', { name: 'get_look_schema', arguments: { part: 'all' } });
  assert.deepEqual(all.result.structuredContent, { ...expected, schema });

  const bad = await rpc('tools/call', { name: 'get_look_schema', arguments: { part: 'tokens' } });
  assert.equal(bad.error.code, -32602);
});

test('validate_look accepts a look without issues', async () => {
  const { result } = await rpc('tools/call', { name: 'validate_look', arguments: { look: LOOK } });
  assert.equal(result.isError, undefined);
  assert.deepEqual(result.structuredContent, { valid: true, issues: [] });
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
});

test('validate_look lists the issues of a broken look as a result, not as an error', async () => {
  const { result } = await rpc('tools/call', {
    name: 'validate_look',
    arguments: {
      look: {
        name: 'modern',
        shadow: true,
        theme: { components: { Button: { classNames: { root: 'x' } } } },
        tokens: {
          variables: { nope: '1px', 'appear-duration': '5s' },
          light: { bg: '#ffffff', fg: '#eeeeee' },
        },
      },
    },
  });
  assert.equal(result.isError, undefined);
  assert.equal(result.structuredContent.valid, false);
  assert.deepEqual(
    result.structuredContent.issues.map((issue) => issue.split(':')[0]),
    [
      'shadow',
      'name',
      'theme.components.Button.classNames',
      'tokens.variables.nope',
      'tokens.variables.appear-duration',
      'tokens.dark.bg',
      'tokens.dark.fg',
      'tokens.light.fg',
    ]
  );
});

test('validate_look rejects arguments that are not a look object as protocol errors', async () => {
  assert.equal((await rpc('tools/call', { name: 'validate_look', arguments: {} })).error.code, -32602);
  assert.equal(
    (await rpc('tools/call', { name: 'validate_look', arguments: { look: '{}' } })).error.code,
    -32602
  );
  assert.equal(
    (await rpc('tools/call', { name: 'validate_look', arguments: { look: [] } })).error.code,
    -32602
  );
  assert.equal(
    (await rpc('tools/call', { name: 'get_look_schema', arguments: { name: 'x' } })).error.code,
    -32602
  );
});

test('create_look returns the look task with the brief', async () => {
  const list = await rpc('prompts/list');
  const prompt = list.result.prompts.find((candidate) => candidate.name === 'create_look');
  assert.deepEqual(
    prompt.arguments.map((argument) => [argument.name, argument.required]),
    [
      ['description', true],
      ['name', false],
      ['extends', false],
    ]
  );

  const got = await rpc('prompts/get', {
    name: 'create_look',
    arguments: { description: 'warm paper, serif type', name: 'paper', extends: 'modern' },
  });
  const [message] = got.result.messages;
  assert.equal(message.role, 'user');
  assert.equal(message.content.type, 'text');
  assert.ok(message.content.text.startsWith(LOOK_DOCUMENT.prompt));
  assert.match(message.content.text, /The look to write: warm paper, serif type/);
  assert.match(message.content.text, /Name it "paper"\./);
  assert.match(message.content.text, /built-in look "modern"/);

  const plain = await rpc('prompts/get', {
    name: 'create_look',
    arguments: { description: 'dense and gray' },
  });
  assert.doesNotMatch(plain.result.messages[0].content.text, /Name it|built-in look "/);
});

test('create_look rejects a missing brief, an unknown base look and unknown arguments', async () => {
  const get = (args) => rpc('prompts/get', { name: 'create_look', arguments: args });
  assert.equal((await get({})).error.code, -32602);
  assert.equal((await get({ description: ' ' })).error.code, -32602);
  assert.equal((await get({ description: 'x', extends: 'glass' })).error.code, -32602);
  assert.equal((await get({ description: 'x', tone: 'warm' })).error.code, -32602);
  assert.equal((await get({ description: 7 })).error.code, -32602);
  assert.equal((await rpc('prompts/get', { name: 'nope' })).error.code, -32602);
});

test('leaves structured output out for older protocol versions', async () => {
  const init = await rpc('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'old', version: '0' },
  });
  assert.equal(init.result.protocolVersion, '2024-11-05');
  const { result } = await rpc('tools/list', {});
  assert.equal(result.tools[0].outputSchema, undefined);
  const call = await rpc('tools/call', { name: 'list_components', arguments: {} });
  assert.equal(call.result.structuredContent, undefined);
});

test('lists the use_component prompt and returns the component task for it', async () => {
  const list = await rpc('prompts/list');
  assert.deepEqual(
    list.result.prompts.map((prompt) => prompt.name),
    ['use_component', 'create_look']
  );
  assert.equal(list.result.prompts[0].arguments[0].required, true);

  const got = await rpc('prompts/get', {
    name: 'use_component',
    arguments: { name: 'tool-approval-card' },
  });
  assert.equal(got.result.messages[0].role, 'user');
  assert.match(got.result.messages[0].content.text, /^Add ToolApprovalCard/);

  const unknown = await rpc('prompts/get', { name: 'use_component', arguments: { name: 'Nope' } });
  assert.equal(unknown.error.code, -32602);
});

test('get_component passes the prompt and the preview screenshots through', async () => {
  const reply = await rpc('tools/call', {
    name: 'get_component',
    arguments: { name: 'ToolApprovalCard' },
  });
  const docs = JSON.parse(reply.result.content[0].text);
  assert.equal(docs.preview.dark, 'https://example.test/previews/tool-approval-card-dark.jpg');
  assert.match(docs.prompt, /ToolApprovalCard/);
});
