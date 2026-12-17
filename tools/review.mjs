// Prints everything a reviewer must check by reading, for the lessons named.
// Usage: node tools/review.mjs <slug> [slug...]
// The checker (verify.mjs) cannot tell whether a marked answer is actually true.
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = path.resolve(import.meta.dirname, '../site/data/problems');
const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.log('Usage: node tools/review.mjs <slug> [slug...]');
  process.exit(1);
}

const show = (choices) =>
  choices.map((c) => `   ${c.right ? '*' : ' '} ${c.text}  |  ${c.why}`).join('\n');

for (const slug of slugs) {
  const p = (await import(pathToFileURL(path.join(dir, `${slug}.js`)).href)).default;
  console.log(`\n=================== ${slug} ===================`);
  console.log(`summary: ${p.summary}`);
  if (p.history) console.log(`history: ${p.history}`);
  if (p.story) console.log(`story: ${p.story.title}. ${p.story.text}`);
  const g = p.guessFirst;
  if (g) {
    console.log(`\nguess first: ${g.question}`);
    console.log(g.choices.map((c, i) => `   ${i === g.correctIndex ? '*' : ' '} ${c}`).join('\n'));
    console.log(`   because: ${g.explanation}`);
  }
  for (const a of p.approaches) {
    console.log(`\n--- ${a.id}: ${a.idea}`);
    for (const r of a.ladder || []) console.log(`[${r.label}] ${r.question}\n${show(r.choices || [])}\n   shown: ${r.answer}`);
    const seen = new Set();
    const inputs = [p.defaultInput ?? p.defaultNumbers ?? p.makeInput(), p.makeInput(), p.makeInput(), p.makeInput()];
    for (const input of inputs) {
      for (const s of a.generateSteps(structuredClone(input))) {
        if (!s.ask) continue;
        const key = s.ask.q.replace(/-?\d+/g, 'N');
        if (seen.has(key) || seen.size >= 6) continue;
        seen.add(key);
        console.log(`[step, input ${JSON.stringify(input)}] ${s.ask.q}\n${show(s.ask.choices)}`);
      }
    }
    console.log(`slips of this lesson: ${(p.slips || []).join(' / ')}`);
    console.log(`cost: ${p.cost?.time} time, ${p.cost?.space} space`);
  }
  console.log('\nquick test');
  for (const t of p.quiz || []) console.log(`${t.q}\n${show(t.choices)}`);
}
