// Lists the next problems to write, in sheet order. Usage: node tools/todo.mjs [count]
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const load = (p) => import(pathToFileURL(path.resolve(import.meta.dirname, '../site/data', p)));
const { TOPICS } = await load('topics.js');
const { WRITTEN } = await load('written.js');
const NEEDS_DRAWING = new Set(['linked-list', 'binary-trees', 'bst', 'heaps', 'graphs', 'tries']);

let left = Number(process.argv[2] || 8);
console.log(`${WRITTEN.size} of ${TOPICS.reduce((n, t) => n + t.count, 0)} written.`);
for (const topic of TOPICS) {
  if (NEEDS_DRAWING.has(topic.id)) continue;
  for (const p of topic.problems) {
    if (left <= 0) break;
    if (WRITTEN.has(p.slug)) continue;
    console.log(`topic=${topic.id}  slug=${p.slug}  title=${p.title}  blog=${p.blog || 'none'}`);
    left--;
  }
}
console.log(`Skipped until their drawings exist: ${[...NEEDS_DRAWING].join(', ')}`);
