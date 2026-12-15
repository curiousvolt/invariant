# Revision round on the pilot in P:/Projects/DSA/site

You have NO terminal. Never call a command or shell tool (it ends the run and loses work). No listing or searching directories.
Files: index.html, styles.css, js/{app,problem,player,puzzle,store,icons}.js, data/topics.js, data/problems/{selection-sort,bubble-sort,insertion-sorting,merge-sorting,quick-sorting,recursive-bubble-sort,recursive-insertion-sort}.js
Keep the look, plain English, and the data contract: `generateSteps(nums)` steps with items[].val, pseudoLine, cppLine (a checker depends on it). Do not edit C++ or pseudocode unless fixing a bug.

## Requested by the reader
1. NO left accent bar on any callout, card or note anywhere. The left bar is allowed ONLY on the highlighted code line.
2. "Why should you care": one bordered card. Header row: an icon in a small rounded square, the title directly to its right. Body below: the hook text. The uses are cards of the same shape (icon + title row, then text). Use this same card shape for every other callout (only-one-approach note, where people slip, cost).
3. While the animation runs, the code must be beside it so the lit line is visible without scrolling. On wide screens (>=1000px) make the problem page wider (about 1120px) and lay out player on the left, code on the right with tabs "Pseudocode" / "C++", sticky together, both fitting in the viewport height (code panel scrolls itself and keeps the lit line in view, without scrolling the page). On narrow screens stack code right under the player. Remove the separate "Pseudocode and C++" section lower down; keep Copy C++ in the panel.
4. Home map: remove the sharp turns and the jump from the right end of a row back to the left. Use a serpentine layout: row 1 left to right, row 2 right to left, row 3 left to right, and so on (set grid-row/grid-column per card from JS for 3, 2 and 1 columns; keep DOM order numeric). Then every connector is one straight segment between neighbouring cards: horizontal inside a row, vertical at the row end. Keep the slow travelling dot. Redraw on resize.
5. Real mathematical notation. Load KaTeX (CSS and JS from the jsDelivr CDN, pinned version) in index.html. Write math in data strings as `$...$` (for example `$O(n^2)$`, `$O(n \log n)$`, `$n - 1$`) and render it everywhere text is shown (cost, ideas, hooks, ladder answers, notes, player explanation). Escape HTML, and show the plain text if KaTeX fails to load. Never put `$` math inside code blocks. Remember JS strings need `\\log`.

## Curiosity, the new heart of the site
This is NOT a placement or interview guide. Never mention interviews or placements anywhere. The reader is curious how ideas work and where they live in the real world.
A. "Guess first": on each problem page, above the player, one surprising question about that algorithm with 3 choices; choosing one reveals the answer and why, in a card. Example: how many swaps can selection sort ever make on 1000 numbers? Answers must be mathematically correct for the code on that page.
B. "The great sorting race": on the Sorting topic page. All seven sorts run on the same numbers as small bar charts side by side, with live comparison counts and finish order. The reader picks the input: random, already sorted, reversed, many repeats. Drive it from the existing step generators (count steps that compare). Start, pause, reset; honour reduced motion by showing final counts.
C. "The wall no sort can break": a short card on the Sorting topic page: n items have $n!$ orders, each comparison answers yes or no, so at least $\lceil \log_2 n! \rceil$ comparisons are needed in the worst case, which grows like $n \log n$. A slider for n shows the number live.
D. Each problem gets one short "story" card (where the idea came from or a surprising place it appears). Only facts you are certain of; if unsure, describe the idea instead of naming people or dates.

Reply at the end with the files changed and anything unfinished.
