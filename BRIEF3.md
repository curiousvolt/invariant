# Round 3: meaningful art, brain exercise, ready to scale

You have NO terminal. Never call a command or shell tool. No listing or searching directories.
Site: P:/Projects/DSA/site (index.html, styles.css, js/{app,problem,player,puzzle,race,math,art,store,icons}.js, data/{topics,sheet}.js, data/problems/*.js for the 7 sorting slugs). Checker: P:/Projects/DSA/tools/verify.mjs.
Keep the look and the earlier rules (no left accent bars except code highlight, no lines on the home map, KaTeX math, never mention interviews or placements, plain English).

## 1. Icon
"Why should you care" uses a simple light bulb icon.

## 2. Art must show the idea written beside it
The drawings in js/art.js are generic and often do not match their card (the story card is always a route). For EACH card of each of the 7 problems (why, story, guess): first read its text, then decide the one idea to show, then draw it. Above each drawing write a one-line comment "Shows: ...". A reader should be able to guess the card's point from the picture. Examples: selection sort "at most one write per pass" = many looks, one move; merge sort story about files too big for memory = small sorted stacks flowing into one long tape; a guess about halving 1024 = a bar halving again and again (never reveal the correct answer in the picture). Drawings live with the problem data (`art: { why, story, guess }`, SVG inner markup built with small helpers exported by art.js), so new problems bring their own. Same thin-line style, theme colour classes, gentle motion, respects reduced motion, short labels allowed.

## 3. Brain exercise (fun, not exam)
A. "Be the computer" toggle on the player: before a meaningful step (a swap or a choice) the player pauses and asks the reader to make the move (tap the two cards to swap, or the card to pick). Right: it glides on, streak counter rises. Wrong: kind hint saying why, try again. It must be derived from the steps, so it works for any problem.
B. "Break it" challenge: the reader reorders 6-8 numbers (tap two to swap, keyboard too) to make the algorithm do as many comparisons as possible; live count, their best saved in localStorage, the true maximum computed by the code (try all orders, only for n<=8), a small celebration when they reach it. Skip the card if the count cannot change (say why that is interesting instead, e.g. selection sort).
Both must be optional, never blocking the page.

## 4. Ready to scale to all 412 problems
- data/sheet.js (already written, do not edit) holds every topic's problems: {slug,title,group,blog?}. Topic pages list them all, grouped by `group`. All 19 topics open.
- A problem with data/problems/<slug>.js is loaded with dynamic import and shown in full. Keep the list of written slugs in data/written.js. Any other problem shows a calm "not written yet" page with title, practice link https://takeuforward.org/practice/dsa/<slug>, blog link (prefix https://takeuforward.org) and Mark solved.
- Player and checker must not assume sorting. A data file supplies: `makeInput()`, per approach `generateSteps(input)`, `expected(input)` and `cppTest` (C++ lines of a main() that tests the solution against a simple reference and returns non-zero on failure); the last step carries `result`. Player step fields: items[{id,val}], say, vars, pseudoLine, cppLine, active, compare, swapping, sorted, special, pointers {name:index}, found [indexes], note. Update the 7 files and tools/verify.mjs to this contract (verify reads data files, compares result with expected on many inputs, compiles cpp + cppTest with g++).
- The race stays on the Sorting topic only.

## 5. Write P:/Projects/DSA/AUTHORING.md
Short and complete guide for low-cost workers who will add problems one data file at a time: the contract, one annotated example file path, brute/better/best rule (only real ones), ladder rules (question first, code grows), art rule above, curiosity rules (a surprising question, only facts you are certain of, mostly ideas rather than names and dates), a checklist.

Reply with files changed and anything unfinished.
