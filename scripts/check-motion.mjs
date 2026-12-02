#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SOURCE = 'package/src';
const TOKENS_FILE = 'package/src/styles/vars.module.css';
const MOVEMENT =
  /\b(transform|translate|scale|rotate|height|width|max-height|max-width|grid-template-rows|grid-template-columns|inset|top|left|right|bottom|margin|padding|filter|all)\b/;
const KEYWORD_CURVE = /\b(ease|ease-in|ease-out|ease-in-out|linear)\b/;

const args = process.argv.slice(2);
const all = args.includes('--all');
const explicit = args.filter((arg) => !arg.startsWith('--'));

function run(command) {
  return execSync(command, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

function changedFiles() {
  let base = '';
  for (const ref of ['origin/main', 'main']) {
    try {
      base = run(`git merge-base HEAD ${ref}`).trim();
      break;
    } catch {
      base = '';
    }
  }
  const lists = [
    base ? run(`git diff --name-only ${base} -- ${SOURCE}`) : '',
    run(`git diff --name-only -- ${SOURCE}`),
    run(`git ls-files --others --exclude-standard -- ${SOURCE}`),
  ];
  return [...new Set(lists.join('\n').split('\n').filter(Boolean))];
}

function targetFiles() {
  if (explicit.length) {
    return explicit.map((file) => path.relative(ROOT, path.resolve(file)));
  }
  if (all) {
    return globSync(`${SOURCE}/**/*.css`, { cwd: ROOT });
  }
  return changedFiles();
}

function parse(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
  const declarations = [];
  const stack = [];
  let buffer = '';
  let line = 1;
  let bufferLine = 1;
  for (const char of source) {
    if (char === '{') {
      stack.push(buffer.trim());
      buffer = '';
    } else if (char === '}') {
      if (buffer.trim()) {
        declarations.push({ text: buffer.trim(), stack: [...stack], line: bufferLine });
      }
      stack.pop();
      buffer = '';
    } else if (char === ';') {
      declarations.push({ text: buffer.trim(), stack: [...stack], line: bufferLine });
      buffer = '';
    } else {
      if (!buffer.trim() && char.trim()) {
        bufferLine = line;
      }
      buffer += char;
    }
    if (char === '\n') {
      line += 1;
    }
  }
  return declarations;
}

function check(file) {
  const css = readFileSync(path.join(ROOT, file), 'utf8');
  const errors = [];
  const warnings = [];
  const declarations = parse(css);
  const reduced = declarations.some((item) =>
    item.stack.some((selector) => selector.includes('prefers-reduced-motion'))
  );
  const moving = [];

  for (const item of declarations) {
    const match = item.text.match(/^([a-z-]+)\s*:\s*([\s\S]*)$/);
    if (!match) {
      continue;
    }
    const [, property, value] = match;
    const inReduced = item.stack.some((selector) => selector.includes('prefers-reduced-motion'));
    const inKeyframes = item.stack.some((selector) => selector.startsWith('@keyframes'));

    if (/cubic-bezier\(/.test(value) && file !== TOKENS_FILE) {
      errors.push(`${file}:${item.line} cubic-bezier в компоненте — используй var(--ae-ease)`);
    }
    if (inReduced || inKeyframes) {
      continue;
    }
    if ((property === 'animation' || property === 'animation-name') && !/^none\b/.test(value)) {
      moving.push(item.line);
    }
    if (property === 'transition' || property === 'transition-property') {
      for (const part of value.split(/,(?![^(]*\))/)) {
        if (!MOVEMENT.test(part)) {
          continue;
        }
        moving.push(item.line);
        if (property === 'transition' && KEYWORD_CURVE.test(part) && !/var\(--ae-/.test(part)) {
          warnings.push(
            `${file}:${item.line} перемещение на «${part.trim().replace(/\s+/g, ' ')}» — кривая перемещений var(--ae-ease)`
          );
        }
      }
    }
  }

  if (moving.length && !reduced) {
    errors.push(
      `${file}:${moving[0]} движение без @media (prefers-reduced-motion: reduce) — выключи перемещение для тех, кто его отключил`
    );
  }
  return { errors, warnings };
}

const files = targetFiles().filter(
  (file) => file.endsWith('.css') && existsSync(path.join(ROOT, file))
);
const errors = [];
const warnings = [];
for (const file of files) {
  const result = check(file);
  errors.push(...result.errors);
  warnings.push(...result.warnings);
}

for (const message of warnings) {
  console.log(`предупреждение  ${message}`);
}
for (const message of errors) {
  console.log(`ошибка          ${message}`);
}
console.log(
  `check-motion: файлов ${files.length}, ошибок ${errors.length}, предупреждений ${warnings.length}` +
    ' (правила: DESIGN.md, раздел Motion)'
);
process.exit(errors.length ? 1 : 0);
