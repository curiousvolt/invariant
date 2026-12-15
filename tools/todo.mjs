// Shows the next section to build, in batches of 8. Usage: node tools/todo.mjs
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const load = (p) => import(pathToFileURL(path.resolve(import.meta.dirname, '../site/data', p)));
const { TOPICS } = await load('topics.js');
const { WRITTEN } = await load('written.js');
const total = TOPICS.reduce((n, t) => n + t.count, 0);
console.log(`${WRITTEN.size} of ${total} written.`);

// The "next section" is the first topic, in sheet order, with anything left to write.
const next = TOPICS.find((t) => t.problems.some((p) => !WRITTEN.has(p.slug)));
if (!next) {
  console.log('Every section is written.');
} else {
  const left = next.problems.filter((p) => !WRITTEN.has(p.slug));
  console.log(`Next section: ${next.name} (topic=${next.id}), ${left.length} of ${next.count} left.`);
  left.forEach((p, i) => {
    if (i % 8 === 0) console.log(`\n-- batch ${i / 8 + 1} --`);
    console.log(`slug=${p.slug}  title=${p.title}  blog=${p.blog || 'none'}`);
  });
}
