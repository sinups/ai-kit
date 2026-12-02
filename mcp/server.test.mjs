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

const FILES = {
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
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
});

after(() => {
  server.kill();
  http.close();
});

test('lists read-only tools with output schemas', async () => {
  const { result } = await rpc('tools/list', {});
  assert.deepEqual(
    result.tools.map((tool) => tool.name),
    ['list_components', 'search_components', 'get_component', 'get_source']
  );
  for (const tool of result.tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.inputSchema.type, 'object');
    assert.equal(tool.outputSchema.type, 'object');
  }
});

test('finds a component by what it does', async () => {
  const { result } = await rpc('tools/call', { name: 'search_components', arguments: { query: 'approval card' } });
  assert.equal(result.structuredContent.items[0].name, 'ToolApprovalCard');
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
});

test('returns docs and source by name or slug', async () => {
  const docs = await rpc('tools/call', { name: 'get_component', arguments: { name: 'tool-approval-card' } });
  assert.equal(docs.result.structuredContent.hasSource, true);
  assert.equal(docs.result.structuredContent.source, undefined);
  const source = await rpc('tools/call', { name: 'get_source', arguments: { name: 'ToolApprovalCard' } });
  assert.equal(source.result.structuredContent.path, 'package/src/tools/ToolApprovalCard.tsx');
});

test('reports an unknown component as a tool error', async () => {
  const { result } = await rpc('tools/call', { name: 'get_component', arguments: { name: 'Nope' } });
  assert.equal(result.isError, true);
});

test('rejects unknown tools and bad arguments as protocol errors', async () => {
  assert.equal((await rpc('tools/call', { name: 'nope', arguments: {} })).error.code, -32602);
  assert.equal((await rpc('tools/call', { name: 'get_component', arguments: {} })).error.code, -32602);
  assert.equal((await rpc('tools/call', { name: 'search_components', arguments: { query: 'x', limit: 0 } })).error.code, -32602);
  assert.equal((await rpc('unknown/method', {})).error.code, -32601);
});

test('leaves structured output out for older protocol versions', async () => {
  const init = await rpc('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'old', version: '0' } });
  assert.equal(init.result.protocolVersion, '2024-11-05');
  const { result } = await rpc('tools/list', {});
  assert.equal(result.tools[0].outputSchema, undefined);
  const call = await rpc('tools/call', { name: 'list_components', arguments: {} });
  assert.equal(call.result.structuredContent, undefined);
});
