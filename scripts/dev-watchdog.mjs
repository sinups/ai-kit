import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  closeSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  readSync,
  rmSync,
  statSync,
  watch,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE = join(ROOT, 'site');
const LOG = join(SITE, '.next/dev/logs/next-development.log');
const DIST = join(ROOT, 'package/dist');
const WATCHED = [join(SITE, 'app'), DIST];
const SITE_READS_FROM_DIST = /^(esm\/.*\.mjs|styles(\.layer)?\.css)$/;
const tracked = (path) => {
  if (path.startsWith(`${DIST}/`)) return SITE_READS_FROM_DIST.test(relative(DIST, path));
  return /\.(tsx?|css)$/.test(path) && !/\.(test|story)\.|\/\.[^/]*$/.test(path);
};

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};
const restart = args.includes('--restart');
const once = args.includes('--once');
const verbose = args.includes('--verbose');
const port = Number(option('port', 4100));
const graceMs = Number(option('grace', 15)) * 1000;
const missesToRestart = Number(option('misses', 2));
const archive = option('archive', join(tmpdir(), 'ai-kit-dev-watchdog'));

if (args.includes('--help')) {
  console.log(`Usage: node scripts/dev-watchdog.mjs [--restart] [--once] [--verbose]
       [--port 4100] [--grace 15] [--misses 2] [--archive <dir>]

Watches site/app and the parts of package/dist the site reads. After each change of content
the docs dev server must log a compile within --grace seconds; if it logs nothing, its file
watcher lost the change and pages are served stale, and the watchdog prints STALE.

  --restart  after --misses STALE in a row: copy the dev log to --archive (a temp folder by
             default), stop the server on --port, wait until the port is free, remove
             site/.next/dev and run the dev script of site/package.json again
  --once     exit with code 1 on the first STALE
  --verbose  also print every change the server answered`);
  process.exit(0);
}

const hashes = new Map();
const hashOf = (file) => {
  try {
    return createHash('sha1').update(readFileSync(file)).digest('hex');
  } catch {
    return null;
  }
};
const index = (dir) => {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) index(path);
    else if (tracked(path)) hashes.set(path, hashOf(path));
  }
};
WATCHED.forEach(index);

const logSize = () => (existsSync(LOG) ? statSync(LOG).size : 0);
let previousSize = logSize();
let currentSize = previousSize;
const serverAnsweredSince = (offset) => {
  const size = logSize();
  const from = size < offset ? 0 : offset;
  if (size === from) return false;
  const fd = openSync(LOG, 'r');
  const buffer = Buffer.alloc(size - from);
  readSync(fd, buffer, 0, buffer.length, from);
  closeSync(fd);
  return /"source":"Server"[^\n]*(Compil|Error|⨯)/.test(buffer.toString('utf8'));
};

const stamp = () => new Date().toTimeString().slice(0, 8);
let pending = null;
let misses = 0;

const check = () => {
  previousSize = currentSize;
  currentSize = logSize();
  if (!pending) return;
  const { files, since, offset } = pending;
  if (serverAnsweredSince(offset)) {
    if (verbose) console.log(`${stamp()} ok in ${Date.now() - since}ms: ${[...files][0]}`);
    misses = 0;
    pending = null;
    return;
  }
  if (Date.now() - since < graceMs) return;
  pending = null;
  misses += 1;
  console.log(
    `${stamp()} STALE ${misses}/${missesToRestart}: the server on :${port} logged nothing for ${[...files].slice(0, 3).join(', ')}`
  );
  if (once) process.exit(1);
  if (restart && misses >= missesToRestart) {
    restartServer();
    misses = 0;
  }
};

const onChange = (dir) => (_event, name) => {
  if (!name) return;
  const path = join(dir, name);
  if (!tracked(path)) return;
  const next = hashOf(path);
  if (next === hashes.get(path)) return;
  hashes.set(path, next);
  if (!pending) pending = { files: new Set(), since: Date.now(), offset: previousSize };
  pending.files.add(relative(ROOT, path));
};

function listener(portNumber) {
  try {
    return execFileSync('lsof', ['-nP', `-iTCP:${portNumber}`, '-sTCP:LISTEN', '-t'], {
      encoding: 'utf8',
    })
      .split('\n')
      .filter(Boolean)
      .map(Number);
  } catch {
    return [];
  }
}

function devScriptPort() {
  const script = JSON.parse(readFileSync(join(SITE, 'package.json'), 'utf8')).scripts?.dev ?? '';
  return Number(script.match(/--port\s+(\d+)/)?.[1] ?? 3000);
}

function stop(pid) {
  let target = pid;
  try {
    const parent = execFileSync('ps', ['-o', 'ppid=', '-p', String(pid)], { encoding: 'utf8' });
    const command = execFileSync('ps', ['-o', 'command=', '-p', parent.trim()], {
      encoding: 'utf8',
    });
    if (command.includes('next') && command.includes('dev')) target = Number(parent);
  } catch {
    target = pid;
  }
  for (const candidate of new Set([target, pid])) {
    try {
      process.kill(candidate, 'SIGTERM');
      return;
    } catch {
      continue;
    }
  }
}

function restartServer() {
  if (devScriptPort() !== port) {
    console.log(
      `${stamp()} not restarting: the dev script of site/package.json does not serve :${port}`
    );
    return;
  }
  mkdirSync(archive, { recursive: true });
  if (existsSync(LOG)) copyFileSync(LOG, join(archive, `next-development-${Date.now()}.log`));
  listener(port).forEach(stop);
  const deadline = Date.now() + 15000;
  while (listener(port).length > 0 && Date.now() < deadline) {
    execFileSync('sleep', ['0.5']);
  }
  if (listener(port).length > 0) {
    console.log(
      `${stamp()} not restarting: :${port} is still taken after 15s; site/.next/dev kept`
    );
    return;
  }
  rmSync(join(SITE, '.next/dev'), { recursive: true, force: true });
  const out = openSync(join(archive, 'next-dev.out'), 'a');
  spawn('corepack', ['yarn', 'dev'], {
    cwd: SITE,
    detached: true,
    stdio: ['ignore', out, out],
  }).unref();
  previousSize = 0;
  currentSize = 0;
  console.log(`${stamp()} restarted the dev server on :${port}; output in ${archive}/next-dev.out`);
}

for (const dir of WATCHED) {
  if (existsSync(dir)) watch(dir, { recursive: true }, onChange(dir));
}
setInterval(check, 1000);
console.log(
  `${stamp()} watching ${WATCHED.map((dir) => relative(ROOT, dir)).join(', ')}; grace ${graceMs / 1000}s, ${restart ? `restart after ${missesToRestart} misses` : 'report only'}`
);
