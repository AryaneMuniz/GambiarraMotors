// Confere a sintaxe de TODOS os arquivos do jogo (um erro em qualquer módulo trava a tela "Abrindo a oficina…").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const files = [];
(function walk(dir) { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); } })('src');

test('sintaxe: todos os arquivos do jogo abrem sem erro', () => {
  const bad = [];
  for (const f of files) {
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(f), encoding: 'utf8' });
    if (r.status !== 0) bad.push(f + ': ' + (r.stderr.split('\n').find((l) => /Error/.test(l)) || 'erro'));
  }
  assert.deepEqual(bad, []);
});
