// Runs every problem's animation against expected(input) and compiles cpp + cppTest.
// Usage: node tools/verify.mjs
import { readdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = path.resolve(import.meta.dirname, '../site/data/problems');
const writtenPath = path.resolve(import.meta.dirname, '../site/data/written.js');
const { WRITTEN } = await import(pathToFileURL(writtenPath).href);

const { grade, verifyLines, slotKeysFor } = await import(
  pathToFileURL(path.resolve(import.meta.dirname, '../site/js/blocks-core.js')).href
);

let totalBlockNodes = 0;
let totalFallbackNodes = 0;

// The block builder must round-trip every line, accept its own template-built solution,
// reject a missing piece, and reject an empty blank.
function checkBlocks(id, lines, lang) {
  const report = verifyLines(lines, lang);
  totalBlockNodes += report.totalNodes;
  totalFallbackNodes += report.fallbackCount;
  for (const err of report.failures) fails.push(`${id}: ${err}`);

  const tree = report.tree;
  if (!tree.length) return fails.push(`${id}: no blocks`);

  let n = 0;
  const place = (node) => ({
    id: `n${n++}`,
    templateId: node.templateId,
    kind: node.kind,
    container: node.container,
    slots: { ...(node.slots || {}) },
    ...(node.fixedText !== undefined ? { fixedText: node.fixedText } : {}),
    lang: node.lang,
    children: node.children.map(place)
  });

  const built = tree.map(place);
  if (!grade(tree, built).solved) fails.push(`${id}: blocks reject their own solution`);
  if (grade(tree, built.slice(0, -1)).solved) fails.push(`${id}: blocks accept a missing piece`);

  // Blank out the first available slot and verify grading rejects it.
  let blanked = false;
  const cloneWithEmpty = (list) =>
    list.map((node) => {
      const slots = { ...(node.slots || {}) };
      if (!blanked) {
        const keys = slotKeysFor(node.templateId, node.lang);
        if (keys.length) {
          slots[keys[0]] = '';
          blanked = true;
        }
      }
      return { ...node, slots, children: cloneWithEmpty(node.children) };
    });

  const withEmpty = cloneWithEmpty(built);
  if (blanked && grade(tree, withEmpty).solved) {
    fails.push(`${id}: blocks accept an empty blank`);
  }
}

const { strayDots } = await import(pathToFileURL(path.resolve(import.meta.dirname, '../site/js/art.js')).href);

const { checkArt } = await import(pathToFileURL(path.resolve(import.meta.dirname, 'art-check.mjs')).href);

const { layoutGraph } = await import(pathToFileURL(path.resolve(import.meta.dirname, '../site/js/graph-view.js')).href);

// Returns what is wrong with a step's linked list, tree or graph, or null.
function graphProblem(graph) {
  const ids = new Set((graph.nodes || []).map((n) => n.id));
  if (ids.size !== (graph.nodes || []).length) return 'two nodes share an id';
  if ((graph.edges || []).some((e) => !ids.has(e.from) || !ids.has(e.to))) return 'an edge points at a missing node';
  if (Object.values(graph.pointers || {}).some((id) => id !== null && id !== undefined && !ids.has(id)))
    return 'a pointer points at a missing node';
  const spots = [...layoutGraph(graph).values()];
  if (spots.length !== ids.size) return 'a node has no position';
  if (spots.some((a, i) => spots.slice(i + 1).some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 38)))
    return 'two nodes sit on top of each other';
  return null;
}

const out = mkdtempSync(path.join(tmpdir(), 'dsa-'));
const fails = [];

function linesInRange(spec, len) {
  if (typeof spec === 'number') return spec >= -1 && spec < len;
  if (Array.isArray(spec)) return spec.every((n) => typeof n === 'number' && n >= -1 && n < len);
  return false;
}

const files = readdirSync(dir).filter((f) => f.endsWith('.js')).sort();

for (const file of files) {
  const p = (await import(pathToFileURL(path.join(dir, file)).href)).default;
  if (!p || !p.slug) {
    fails.push(`${file}: missing default export or slug`);
    continue;
  }
  if (!WRITTEN.has(p.slug)) {
    fails.push(`${p.slug}: missing from site/data/written.js`);
  }
  if (typeof p.makeInput !== 'function') {
    fails.push(`${p.slug}: missing makeInput()`);
    continue;
  }
  if (typeof p.expected !== 'function') {
    fails.push(`${p.slug}: missing expected(input)`);
    continue;
  }
  const cppTestStr = Array.isArray(p.cppTest)
    ? p.cppTest.join('\n')
    : typeof p.cppTest === 'string'
      ? p.cppTest
      : '';
  if (!cppTestStr.trim()) {
    fails.push(`${p.slug}: missing cppTest`);
  }

  const inputs = [];
  if (p.defaultInput !== undefined) inputs.push(p.defaultInput);
  else if (p.defaultNumbers !== undefined) inputs.push(p.defaultNumbers);
  for (let t = 0; t < 30; t++) {
    try {
      inputs.push(p.makeInput());
    } catch (e) {
      fails.push(`${p.slug}: makeInput() threw ${e.message}`);
      break;
    }
  }

  for (const [card, drawing] of Object.entries(p.art || {})) {
    const stray = strayDots(drawing);
    if (stray.length) fails.push(`${p.slug}: ${card} drawing has ${stray.length} moving dot(s) with no line under them`);
    for (const problem of checkArt(drawing)) fails.push(`${p.slug}: ${card} drawing: ${problem}`);
  }

  for (const a of p.approaches || []) {
    const id = `${p.slug}/${a.id}`;
    for (const inp of inputs) {
      try {
        const steps = a.generateSteps(structuredClone(inp));
        if (!Array.isArray(steps) || steps.length === 0) {
          fails.push(`${id}: generateSteps returned empty steps`);
          break;
        }
        const last = steps.at(-1);
        if (!('result' in last)) {
          fails.push(`${id}: last step is missing "result"`);
          break;
        }
        const want = p.expected(structuredClone(inp));
        if (JSON.stringify(last.result) !== JSON.stringify(want)) {
          fails.push(`${id}: got ${JSON.stringify(last.result)}, expected ${JSON.stringify(want)} for input ${JSON.stringify(inp)}`);
          break;
        }
        const wrong = steps.map((s) => s.graph && graphProblem(s.graph)).find(Boolean);
        if (wrong) {
          fails.push(`${id}: ${wrong}`);
          break;
        }
        const bad = steps.find(
          (s) => !linesInRange(s.pseudoLine, a.pseudo.length) || !linesInRange(s.cppLine, a.cpp.length)
        );
        if (bad) {
          fails.push(`${id}: line out of range (${JSON.stringify(bad.pseudoLine)} / ${JSON.stringify(bad.cppLine)})`);
          break;
        }
      } catch (e) {
        fails.push(`${id}: animation threw ${e.message}`);
        break;
      }
    }

    checkBlocks(`${id} pseudo`, a.pseudo, 'pseudo');
    checkBlocks(`${id} cpp`, a.cpp, 'cpp');

    const checkChoices = (where, choices) => {
      if (!choices) return;
      if (choices.length < 2 || choices.filter((c) => c.right).length !== 1 || choices.some((c) => !c.text || !c.why)) {
        fails.push(`${id}: ${where} needs 2+ choices, each with text and why, exactly one right`);
      }
    };
    for (const r of a.ladder || []) checkChoices(`ladder "${r.label}"`, r.choices);
    for (const [i, t] of (p.quiz || []).entries()) checkChoices(`quiz ${i + 1}`, t.choices);
    for (const s of a.generateSteps(p.makeInput())) if (s.ask) checkChoices('step ask', s.ask.choices);

    if ((a.ladder || []).length !== 6) fails.push(`${id}: ladder has ${(a.ladder || []).length} rungs, needs 6`);
    for (const r of a.ladder || []) {
      if ((r.added || []).some((i) => i < 0 || i >= r.code.length)) {
        fails.push(`${id}: ladder "${r.label}" highlights an out-of-range line`);
      }
    }

    if (cppTestStr.trim()) {
      const safeName = `${p.slug}-${a.id}`.replace(/[^a-zA-Z0-9_-]/g, '_');
      const src = path.join(out, `${safeName}.cpp`);
      const exe = src + '.exe';
      writeFileSync(src, a.cpp.join('\n') + '\n' + cppTestStr + '\n');
      try {
        execFileSync('g++', ['-std=c++17', src, '-o', exe], { stdio: 'pipe' });
        execFileSync(exe, { stdio: 'pipe', timeout: 20000 });
      } catch (e) {
        fails.push(`${id} C++: ${String(e.stderr || e.stdout || e.message).slice(0, 300)}`);
      }
    }
  }
  console.log('checked', p.slug, (p.approaches || []).length, 'approach(es)');
}

for (const slug of WRITTEN) {
  if (!files.includes(`${slug}.js`)) fails.push(`${slug}: listed in written.js but has no data file`);
}

console.log(`blocks: ${totalBlockNodes} lines parsed, ${totalFallbackNodes} fell back to generic do block`);
console.log(fails.length ? fails.join('\n') : 'ALL PASS');
process.exit(fails.length ? 1 : 0);
