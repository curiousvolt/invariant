# Build the pilot: a visual DSA site (7 Sorting problems)

You are the lead. Give workstreams to Hydrogen subagents, then review their work yourself.
Do NOT run shell commands (they are denied and end the run). Do not list or search directories. Only read, create and edit files.
Read `P:/Projects/DSA/demo/index.html` first: the user approved its look (clean, minimal). Keep its colour tokens, fonts, spacing and pill/box style.

## The reader
One curious learner. They understand an algorithm and can solve it on paper, but cannot turn it into pseudocode or C++.
Teaching that conversion is the MAIN goal. Second goal: make it a curious, enjoyable journey (why it exists, where real software uses it), not exam drill.
Plain, simple English. Short sentences. State only real-world facts you are sure of. Write everything in your own words; never copy takeUforward text.

## Tech (no build step, no dependencies, no frameworks)
Static files in `P:/Projects/DSA/site/`, ES modules, hash routes `#/`, `#/topic/sorting`, `#/p/<slug>`. Exactly these files:
- index.html, styles.css
- js/app.js (router, home, topic page), js/problem.js (problem page), js/player.js (animation), js/puzzle.js, js/store.js, js/icons.js (inline SVG, Lucide style)
- data/topics.js, data/problems/<slug>.js for the 7 slugs below
Fix the data-file shape yourself BEFORE handing work to subagents, and give each subagent its own files only.

## Pages
- Home: the journey as a map of 19 topics joined by thin lines with a slow travelling dot; solved counts. Only Sorting is open; others say "Soon".
  Topics and counts: Sorting 7, Arrays 32, Hashing 6, Binary Search 32, Strings 7, Recursion 22, Linked List 49, Bit Manipulation 14, Greedy 14, Sliding Window and Two Pointer 13, Stacks and Queues 31, Binary Trees 32, Binary Search Trees 15, Heaps 20, Graphs 46, Dynamic Programming 53, Tries 7, Advanced Strings 9, Maths 3.
- Topic page: a one-paragraph story of the topic, then the problem list with solved ticks.
- Problem page, in this order:
  1. "Why should you care": a short hook and 2-3 real uses.
  2. "Watch a human do it": the player.
  3. "Turn your idea into code" (most important): a vertical ladder, read top to bottom, of rungs: say it in plain words; what repeats (outer loop); what repeats inside (inner loop); what must be remembered (variables, and why each exists); the decision (condition); the edges (start, stop, off by one).
     Each rung first asks the reader a question, then reveals the answer on click, and shows the code GROWING: the lines added at this rung are highlighted over the lines from earlier rungs.
  4. Pseudocode and C++ side by side, the active line lit in step with the player.
  5. "Your turn": the pseudocode lines shuffled, reader puts them in order (click or keyboard), with a check button and a hint.
  6. Where people slip, cost (time and space, explained in words), links, "Mark solved".
- Where an algorithm has brute / better / best versions, show tabs with what was wasteful before. Where it has only one, say so; do not pad. (Bubble sort: plain, then early exit.)
- Do NOT draw the demo's three-pill zigzag ("How you see it / What to remember / Code"); the reader found the lower middle pill confusing. The ladder replaces it.

## Animation
Smooth, never jittery. Keep one DOM element per value (stable id) and move it with CSS transforms, about 450ms ease-in-out; never rebuild the array with innerHTML between steps.
Colours and text cross-fade; page sections fade and rise gently on entry. Fixed heights for the explanation line and variables so nothing shifts. Honour prefers-reduced-motion.
Player: play, pause, previous, next, progress bar, speed, "new numbers". Merge sort must show the splitting into halves; quick sort must mark the pivot and partition; recursive versions must show the call stack.
Steps must be produced by actually running the algorithm in JS, never typed by hand. Duplicated values must work.

## Code
C++ in every approach is complete and compilable, stored as an array of lines, with entry point `void sortArray(vector<int>& a)`; helper functions above it are fine.
Light and dark themes, works at 360px wide, keyboard usable. localStorage (inside try/catch) for theme and solved marks. No login, no server.

## The 7 problems (practice link = https://takeuforward.org/practice/dsa/<slug>)
selection-sort, bubble-sort, insertion-sorting, merge-sorting, quick-sorting, recursive-bubble-sort, recursive-insertion-sort.
The first five also link to https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/<name>-algorithm with name = selection-sort, bubble-sort, insertion-sort, merge-sort, quick-sort.

When done, reply with a short list of files written and anything you left unfinished.
