// Runs every lesson's stored solution through the block runner (site/js/runner.js).
// Prints which lessons the runner can execute and fails if a runnable solution gets a wrong verdict.
// Usage: node tools/run-check.mjs [slug]
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = path.resolve(import.meta.dirname, '../site/data/problems');
const core = await import(pathToFileURL(path.resolve(import.meta.dirname, '../site/js/blocks-core.js')).href);
const runner = await import(pathToFileURL(path.resolve(import.meta.dirname, '../site/js/runner.js')).href);

const only = process.argv[2];
let ran = 0;
let unsupported = 0;
const bad = [];
const skipped = [];

for (const f of readdirSync(dir).sort()) {
  const p = (await import(pathToFileURL(path.join(dir, f)).href)).default;
  if (only && p.slug !== only) continue;
  for (const a of p.approaches || []) {
    for (const lang of ['pseudo', 'cpp']) {
      if (!a[lang]?.length) continue;
      const tree = core.buildTree(a[lang], lang);
      const res = runner.runProgram({ tree, expectedTree: tree, lang, problem: p });
      const id = `${p.slug}/${a.id}/${lang}`;
      if (res.status === 'pass') ran++;
      else if (res.status === 'unsupported') {
        unsupported++;
        skipped.push(`${id}: ${res.reason}`);
      } else bad.push(`${id}: ${res.message}`);
    }
  }
}
console.log(`runnable: ${ran}, shape-check only: ${unsupported}`);
if (process.env.VERBOSE || only) console.log(skipped.join('\n'));
console.log(bad.length ? `PROBLEMS\n${bad.join('\n')}` : 'run-check OK');
process.exit(bad.length ? 1 : 0);
