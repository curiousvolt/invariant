# Invariant: instructions for agents

A static site teaching Striver's A2Z DSA sheet from Sorting onward (412 problems). Plain HTML, CSS and ES modules. No build step, no framework, no backend; progress lives in localStorage.

Live at https://invariant.curiousvolt.com

## "Build the next section"

When the owner says this, do it without asking design questions, following the **Builder** steps in `docs/SCALING.md`: one problem at a time, `node tools/verify.mjs` and `node tools/review.mjs <slug>` for each, one commit each.

Do not push or deploy. The work is checked first ("check the last section", **Reviewer** steps in the same file).

Finish the whole section. If only part of it fits in your session, commit what passes and say how many are left; the same request will continue from there. If a problem truly cannot be shown with the existing step fields, skip it and name it in your report rather than changing the engine.

## Fixed, do not redesign

Design and page structure are settled: see `docs/DESIGN.md`. Do not edit the engine (`site/js/`, `site/css/`, `site/index.html`) to add a problem. Never edit `site/data/sheet.js`.

The step fields already cover rows, extra rows (`trays`), grids, call stacks, and nodes with edges (`graph`).

## Writing

Plain English, only facts you are certain of, curious rather than exam-like. Do not copy takeUforward's text; explain in your own words and link to their page.

## Map

| Path | What it holds |
| --- | --- |
| `site/css/` | styles: `base.css` holds the variables, then one file per area |
| `site/js/app.js` | routes, home, topic pages |
| `site/js/problem.js` | lesson page: Play, Reason, Build |
| `site/js/player.js` | animation engine |
| `site/js/graph-view.js` | linked lists, trees, graphs |
| `site/js/hero.js`, `minis.js` | home page puzzle, small tables on topic pages |
| `site/js/blocks.js`, `blocks-core.js` | block builder (layout, picker, shape check) |
| `site/js/runner.js` | runs the learner's blocks on the lesson's `makeInput()`/`expected()` tests; `Check` accepts any program that passes, and shows the real error or wrong answer otherwise. Lessons it cannot run fall back to the shape check |
| `site/js/breakit.js`, `race.js`, `search.js`, `store.js` | extras and storage |
| `site/data/problems/` | one file per written problem |
| `tools/` | checker (`verify.mjs`), runner check (`run-check.mjs`), review printout, next-section list, local server |
