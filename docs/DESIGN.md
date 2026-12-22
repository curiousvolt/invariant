# Design (fixed: do not change without the owner asking)

**Name:** Invariant, what stays true while a loop runs. **Logo:** a loop arrow around a diamond that never moves (`site/index.html`, `site/favicon.svg`).

**Purpose:** for a curious learner who understands algorithms on paper but struggles to turn them into code. Logic building (idea, then pseudocode, then C++) comes first. A brain exercise, never interview or placement prep.

**Look ("a working notebook"):** editorial and calm, with warm paper in light mode and deep warm charcoal in dark mode (theme is applied before first paint in `site/index.html`). Ink typography carries the hierarchy; fewer boxes and generous space separate sections (the owner removed the heavy rules above headings; faint dividers stay between list rows). Muted sage, clay, blue, and sand only, with darker ink variants for text contrast on paper; nothing bright, shiny, gradient, or glassy.

**Typography:** Space Grotesk for headings, Inter for body copy, JetBrains Mono (ligatures off) for code, indices and counters. The owner rejected a serif display face.

**Signature element:** the invariant made visible. Settled or sorted regions sit on a calm sage wash (`--wash`, `--wash-line`) with a plain short label (`settled` / `all settled`), derived strictly from existing step data (`step.sorted` in array stages, `graph.done` in linked-list layouts, and the live selection-sort hero on the home page).

**Stylesheet split:** tokens and shared shell live in `site/css/base.css`, alongside page and component sheets (`home.css`, `topic.css`, `problem.css`, `player.css`, `blocks.css`), linked directly from `site/index.html`.

**Page structure:**
- **Home:** editorial hero with a live looping selection-sort demonstration (`site/js/hero.js`) showing the sage settled wash and one updating line stating what stays true (pauses off-screen and on hidden tabs, shows a still frame with a Next step control under reduced motion); "Continue where you left off" bookmark strip; a start button (hidden once there is a lesson to continue) and three large counts; then "Ready to learn" cards for topics with lessons (number, lesson count, one sentence, progress) and "On the way", a compact numbered list in one column (the owner rejected three) for the rest.
- **Topic page:** editorial header with progress bar and a Start or Continue button, problem rows in one card per group with solved / ready (a play mark) / not written states and no drawings in the list. The Sorting topic ends with "Go further": two boxes that open the Sorting Race and The Wall.
- **Problem page:** five calm chapters shown one at a time under a chapter bar (Idea, Watch, Steps, Build, Wrap up: icon, name and a few words each, on one filled rounded track with the current chapter raised in its own box; no progress lines, the box alone marks where you are (the owner rejected lines over the tabs)), each with Back and Next at its foot; the Focus mode button sits beside the lesson title; drawings sit centred on their own panel; in Build the block builder and quick test sit side by side, with the approach switcher appearing where it applies (Watch, Steps, Build). Idea and Wrap up use two columns on wide screens (guess first, then cost and practice, on the right); Watch pairs the animation stage beside synced Pseudocode/C++; Steps is a guided six-step climb showing one large question at a time beside growing pseudocode under a row of six named step tabs (the owner rejected a staircase and numbering); Build opens a full-screen workspace (statement and examples on the left, blocks on the right) with the Scratch-style block builder (reusable categorized command blocks with fillable blanks and chip pickers) and Break it where applicable. The workspace keeps one gap around and between its panels; a result console at the bottom right shows the verdict, the failing input, your output and the expected output (or three sample cases on a pass), with Start over, Show solution and Check along its lower edge. Workspace panels, the console included, resize by dragging the gaps. A lesson with a quick test shows it as a second card in Build, opening full screen one question at a time. Lessons with choices ask before they tell (see AUTHORING.md section 8). Practice sits centred across the bottom of Wrap up. Focus mode (`site/js/focus.js`) shows the chapters as full-screen slides in one framed sheet with the same space on all four sides: the title and a two-line summary are its head, the slide bar is its foot (never floating over the slide), and only the slide scrolls. Outside focus mode the chapter bar sticks to the top while a lesson scrolls. In Build, `Check` behaves like a judge: it shows the compile error (incomplete code), runtime error or wrong answer, marks only the line that broke, and never says which blocks are right or in the wrong place. It runs the learner's blocks (`site/js/runner.js`) so equivalent programs (`i < n - 1` and `i <= n - 2`, `++i` and `i++`) all pass; blanks accept typed expressions as well as chips.

**Page order for a problem:** Idea (why care, story, guess first), Watch (animation beside code), Steps (guided six-step climb), Build (build with blocks, quick test where written, then "Break it" where it applies), Wrap up (slips, cost, practise links, mark solved, prev/next).

**Footer:** "Made by CuriousVolt" and a Dev note link. The note says why the site exists (fun and a brain exercise, logic over code) and holds the takeUforward credit.

**The owner has rejected these:**
- The Focus mode button inside the chapter bar (it sits beside the lesson title).
- Left accent bars on callouts (only the highlighted code line has one).
- Connector lines between cards or items on the home page.
- Drawings that do not show the idea beside them, or that only fill space.
- Moving dots that do not follow a visible line.
- Line-ordering puzzles and type-the-code exercises. Coding practice is the Scratch-style block builder with reusable command blocks and fillable blanks.
- Em dashes in interface text.
