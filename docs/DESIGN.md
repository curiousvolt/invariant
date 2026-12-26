# Design (fixed: do not change without the owner asking)

**Name:** Invariant, what stays true while a loop runs. **Logo:** "Settled": two raised tiles with a third pressed flat between them (`site/index.html`, `site/favicon.svg`, sources in `docs/redesign/`).

**Purpose:** for a curious learner who understands algorithms on paper but struggles to turn them into code. Logic building (idea, then pseudocode, then C++) comes first. A brain exercise, never interview or placement prep.

**The idea:** the site is a table of number tiles. **Raised means you can press or move it. Flat means it is finished, or only for reading.** When an algorithm is done with a tile, the tile sinks into the table. The flat tiles are what the invariant is about. `docs/redesign/DESIGN-GUIDE.md` has the full rules for tiles, structures and topics that are not written yet.

**Look:** plain green table, cream tiles, pale grey-green page, one orange. Boxy and playful, with no texture, gradients, glass or glow. Light and dark themes (applied before first paint in `site/index.html`). Orange means "look here"; one orange button per screen, plus the player's Play button. The next choice is cream or white, the least important is plain text. The logo's flat orange tile is the one exception.

**Typography:** Schibsted Grotesk for everything, DM Mono (ligatures off) for code, positions and variable names. Only short headings, names and buttons are bold. A sentence or a question never is: it gets a larger size instead. Text that leads is dark, the detail under it is grey.

**Stylesheets:** the variables and shared parts are in `site/css/base.css`; then `home.css`, `topic.css`, `problem.css`, `player.css` and `blocks.css`, linked from `site/index.html`.

**Pages**
- **Home:** six tiles to sort by dragging, tapping two, or with the arrow keys (`site/js/hero.js`), with one line saying what stays true. Then a board of all 412 problems, one small tile each: raised is a lesson, flat green is solved, grey is still to come. `#/topics` opens the home page at the board.
- **Topic page:** the problem list, each lesson with a small table taken from its own animation (`site/js/minis.js`). Sorting ends with two boxes that open the Sorting Race and The Wall.
- **Lesson page:** three modes and nothing around them, **Play, Reason, Build**. The table is on the left in every mode, the panel on the right.
  - **Play** opens first: the task, the approach switcher, the step's question, code with the running line lit, variables, and calls waiting. It always opens on the first step, or where the learner stopped midway, never on the ending. On the last step the code gives way to costs, common slips, practice links, Mark solved and the next lesson. "Why this matters" (hook, opening question, uses, history, story) is one closed line at the bottom.
  - **Reason:** six questions, one at a time, over pseudocode that grows with each answer.
  - **Build:** the way into the full-screen block workspace, the quick test, and Break it where it applies.
  - **Focus** hides everything but the table; "Show code" brings the panel back.
- **Build workspace:** statement and examples, blocks, program, and a result console, with panels that resize by dragging the gaps. Every action there is a raised button, never bare text; choices such as Plain steps / Real C++ sit in a sunken tray with the chosen one raised. `Check` behaves like a judge: it shows the compile error, runtime error or wrong answer, marks only the line that broke, and never says which blocks are right. It runs the learner's blocks (`site/js/runner.js`), so equivalent programs all pass; blanks accept typed expressions as well as chips.

**Screen sizes:** checked from 360 to 1920 wide. From 1100 up, table and panel sit side by side and the page itself does not scroll. Below that they stack, and the table shows only in Play. Below 700 the player controls stay at the bottom of the screen. Nothing scrolls sideways except long code.

**Top bar:** Topics, search, share, theme. Share opens the phone's share menu, or copies the page's link on a computer. Shared links show `site/share.png` (source: `docs/redesign/share-card.html`); every page shows the same card, because the part of the address after `#` never reaches the server.

**Footer:** a green band like the top of the page, with only "Made by CuriousVolt" and a raised Dev note button (not in the top bar). The Dev note is the owner's own words: do not rewrite it.

**The owner has rejected these:**
- Line drawings and other flat 2D animations in lessons. The tiles are the picture. (`art` in older lesson files is no longer shown.)
- Any lesson screen besides Play, Reason and Build.
- Texture on the green table.
- An indigo table. It was tried in place of the green and turned down.
- Connector lines between cards or items on the home page.
- Line-ordering puzzles and type-the-code exercises. Coding practice is the block builder.
- Em dashes in interface text.
