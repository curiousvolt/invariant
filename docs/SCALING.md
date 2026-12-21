# Scaling: one model writes, another checks

One model writes a section of lessons. A second model (or a person) checks it. Only the checked work is pushed and published.

## What to paste

To the writing model:

> Read AGENTS.md, AUTHORING.md and docs/SCALING.md, then build the next section as the builder. Do not push or deploy.

To the checking model, afterwards:

> Read AGENTS.md and docs/SCALING.md, then check the last section as the reviewer.

## Builder

Work on **one problem at a time**. Do not start the next until this one passes.

0. Note the starting commit: `git rev-parse --short HEAD`. You will report it.
1. `node tools/todo.mjs` gives the section. Take the first problem left.
2. Read `AUTHORING.md` and `site/data/problems/linear-search.js`. Copy the shape of that file.
3. Write `site/data/problems/<slug>.js` yourself, by hand. **Do not write a script that generates or rewrites lesson files.** Quote file names in the shell: some contain apostrophes.
4. Add the slug to `site/data/written.js`.
5. `node tools/verify.mjs` until it prints `ALL PASS`. Fix the lesson, never the checker. Then `node tools/run-check.mjs <slug>`: it must print `run-check OK`. Lines it lists as "shape-check only" still work, but the block builder cannot run them (it falls back to comparing block shapes), so prefer ordinary `expected`/`makeInput` data shapes where you can.
6. `node tools/review.mjs <slug>` and read all of it. For every line marked `*`, work the question out yourself and confirm that answer is true. Confirm every unmarked choice is false.
7. Commit that one problem. Go to 1 until the section is done.

You may only change `site/data/problems/` and `site/data/written.js`. Do not touch `tools/`, `site/js/`, `site/css/`, `site/index.html` or `site/data/sheet.js`.

Finish with a report: the starting commit, the lessons added, and everything you were unsure about. Saying "I am not sure of this" is useful. Guessing is not.

### Facts

- Leave `history` out unless you are certain. A missing paragraph is fine, a wrong one is not.
- No names or dates from memory that you cannot stand behind. Explain the idea instead.
- Every number in a question or explanation (counts of comparisons, sizes, totals) must be one you worked out, not one that sounds right.

## Reviewer

The checker proves the animations and the C++ give right answers, and that questions have the right shape. It **cannot** tell whether the marked choice is true, or whether a sentence is correct. That is your job.

1. `git diff --stat <start>..HEAD`. Anything outside `site/data/problems/` and `site/data/written.js` is a problem: read it and undo it unless the owner asked for it.
2. `node tools/verify.mjs` must print `ALL PASS`.
3. For every new lesson, `node tools/review.mjs <slug>` and read the whole output:
   - solve each question before looking at the mark;
   - exactly one choice is true, and each explanation matches its own choice;
   - the opening question, `history`, `story` and costs are correct;
   - no `say` line gives away the answer to the question asked on that step.
4. Read `expected`, `makeInput` and `cppTest`. An `expected` that copies the animation, or a test with no edge cases, proves nothing.
5. If you can use a browser, run `node tools/serve.mjs`, open http://127.0.0.1:8766 and step each new animation to the end.
6. Fix what you find, run `verify` again, commit, and tell the owner what was wrong. If many answers are wrong, say so: the builder needs a smaller task or a better model.
7. Ask the owner before `git push` and `npx wrangler deploy`.
