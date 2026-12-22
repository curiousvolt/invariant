# Authoring Guide — Adding a Problem

Each problem lives in a single ES module at `site/data/problems/<slug>.js` and is registered in `site/data/written.js`. Do not edit `site/data/sheet.js`.

## Annotated examples to copy from

- Single-approach example: `site/data/problems/selection-sort.js`
- Multi-approach example: `site/data/problems/bubble-sort.js`
- Recursion + call stack example: `site/data/problems/merge-sorting.js`

## 1. Data file contract

Export a default object with these fields:

```js
import { L, box, circ, dot, travel, label, big, bars } from '../../js/art.js';

export default {
  slug: 'exact-slug-from-sheet-js',
  topic: 'topic-id-from-sheet-js',
  title: 'Problem Title',
  summary: 'One plain-English sentence describing what the problem asks and does.',
  defaultInput: /* sample input shown on first load (or defaultNumbers for numeric arrays) */,
  // extraInputs: [ ... ],  // more inputs `Check` runs the learner's blocks on, for cases makeInput rarely gives
  // breakIt: false,  // here or on one approach: hides Break it when reordering makes no sense or `compare` skips work
  makeInput() {
    // Returns a fresh random valid input (small enough to animate cleanly: 5–8 items).
  },
  expected(input) {
    // Pure JS reference solver returning the exact expected answer for `input`.
  },
  art: {
    // Shows: <one-line description of what the drawing shows>
    why: '...',
    // Shows: <one-line description of what the drawing shows>
    story: '...',
    // Shows: <one-line description of what the drawing shows>
    guess: '...'
  },
  cppTest: [
    // C++ lines defining `int main()` that tests the solution function(s) against a
    // simple reference on fixed edge cases + random tests. Return 0 on pass, non-zero on failure.
  ],
  whyCare: {
    hook: 'One short sentence on why this idea matters.',
    uses: [
      { title: 'Real use 1', detail: 'Plain-English explanation.' },
      { title: 'Real use 2', detail: 'Plain-English explanation.' }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Short curiosity note (see Curiosity rules below).'
  },
  guessFirst: {
    question: 'A surprising question the reader can guess before watching.',
    choices: ['Choice A', 'Choice B', 'Choice C'],
    correctIndex: 0,
    explanation: 'Clear explanation of why that answer is right.'
  },
  onlyOneNote: null, // Required explanation string if approaches.length === 1; null otherwise.
  approaches: [
    {
      id: 'brute', // short kebab-case id
      name: 'Brute force', // tab label
      wasteful: null, // on better/best approaches, 1 sentence explaining what the previous approach wasted
      idea: 'One or two plain-English sentences explaining this approach.',
      hasCallStack: false, // true if step.callStack is populated
      pseudo: [/* array of pseudocode lines */],
      cpp: [/* array of C++ lines (no main()) */],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Question the reader thinks about before opening?',
          answer: 'Short answer in plain English.',
          code: [/* growing pseudocode lines */],
          added: [0] // 0-based line indices newly added or changed in this rung
        }
      ],
      generateSteps(input) {
        // Returns an array of step objects.
        // The LAST step MUST include `result` matching `expected(input)`.
      }
    }
  ],
  slips: ['Common mistake 1.', 'Common mistake 2.'],
  cost: {
    time: '$O(...)$',
    timeExplain: 'Plain-English explanation of the time bound.',
    space: '$O(...)$',
    spaceExplain: 'Plain-English explanation of extra space.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/<slug>',
    blog: null // or 'https://takeuforward.org<blog-from-sheet.js>'
  }
};
```

### Step object fields

Every step returned by `generateSteps(input)` supports:

| Field | Type | Meaning |
| --- | --- | --- |
| `items` | `Array<{ id, val }>` | Items shown on the stage. Keep stable `id` per item so tiles glide smoothly when moved. |
| `say` | `string` | Plain-English narration for this step (supports inline KaTeX `$...$`). |
| `vars` | `object` | Key/value pairs displayed as variable chips (e.g. `{ n, i, low, high }`). |
| `pseudoLine` | `number \| number[]` | 0-based line index(es) highlighted in `pseudo` (`-1` for none). |
| `cppLine` | `number \| number[]` | 0-based line index(es) highlighted in `cpp` (`-1` for none). |
| `active` | `number[]` | Indices currently being focused on. |
| `compare` | `number[]` | Indices being compared in this step (used for comparison counts and "Break it"). |
| `swapping` | `number[]` | Pair `[a, b]` swapped in this step (triggers "Be the computer" swap prompts). |
| `sorted` | `number[]` | Indices locked in their final state. |
| `special` | `Record<number, string>` | Short tag under specific tiles (e.g. `{ [minIdx]: 'min' }`). |
| `pointers` | `Record<string, number>` | Named pointers shown above tiles (e.g. `{ left: 0, right: 5 }`). |
| `found` | `number[]` | Indices highlighted as found/matched answers. |
| `note` | `string` | Optional short formula or status banner above the narration. |
| `result` | `any` | **Required on the last step**: final computed answer checked against `expected(input)`. |

Optional extra fields:
- `range: [low, high]`, `split: midIndex`, `lifted: [indices]`, `pivot: index`, `callStack: ['fn(...)']`.
- `trays: [{ label, items: [{ id, val }], active: [] }]`: extra labelled rows rendered below the main stage (for a second array, a set/map, or an answer list). Keep stable `id` per item for smooth transitions.
- `grid: { rows: [[{ id, val }]], active: [[r, c]], done: [[r, c]] }`: 2D grid rendered for matrices and triangles (rows are centered, so jagged rows form a triangle). When `grid` is provided and `items` is empty, the 1D stage is hidden automatically.

### Linked lists, trees, graphs: the `graph` field

Set `items: []` and give each step a `graph` (drawn by `site/js/graph-view.js`):

```js
graph: {
  layout: 'list',            // 'list' | 'tree' | 'free'
  nodes: [{ id: 'a', val: 3, tag: 'head' }],   // keep ids stable so nodes glide
  edges: [{ from: 'a', to: 'b' }],             // optional: side 'L'|'R', label, tone 'sage'|'clay'|'faded'
  directed: true,            // arrows; on by default for 'list'
  pointers: { curr: 'a' },   // names written above a node
  active: ['a'], done: [], found: []
}
```

| Topic | How to show it |
| --- | --- |
| Linked list | `layout: 'list'`; nodes stay in place, edges are rewired step by step |
| Binary tree, BST | `layout: 'tree'` with `side` on every edge |
| Heap | `layout: 'tree'` for the shape, `items` for the underlying array |
| Trie | `layout: 'tree'` without `side`; `val` is the letter, `tag` marks a word end |
| Graph | `layout: 'free'`; give every node `x`, `y` from 0 to 100, well apart, `label` for weights |
| Stack, queue | a `trays` row; no graph needed |
| Dynamic programming | `grid` for the table; `graph` only if the recursion tree is the point |

Keep inputs to about 7 nodes. Define the node `struct` at the top of `cpp`; the block builder leaves plain data structs out by itself. The checker rejects overlapping nodes and edges or pointers that name a missing node.

## 2. Brute / Better / Best rule

- Include **only real, distinct approaches** that teach a genuine improvement (e.g., Plain Bubble Sort -> Early-exit Bubble Sort, or Brute $O(n^2)$ -> Hash Map $O(n)$).
- Never pad with fake or trivial variations.
- If a problem has only one core approach, provide that single approach and explain why in `onlyOneNote`.
- On every approach after the first, fill `wasteful` with one sentence stating what the earlier approach wastes.

## 3. Ladder rules

- **Exactly six rungs in EVERY approach** (the checker fails otherwise): 1 say it in plain words; 2 what repeats; 3 what happens inside one repeat; 4 what must be remembered and why; 5 the decision; 6 the edges (start, stop, off by one, empty input). This ladder is the point of the whole site: never shorten it.
- **Question first**: each rung's `question` invites the reader to think before expanding the rung.
- **Code grows step by step**: start with 1–2 lines of plain English and refine it rung by rung until the final rung matches `pseudo`.
- **Highlight only what changed**: `added` must contain only valid 0-based indices into that rung's `code` array.

## 4. Art rule (`art: { why, story, guess }`)

A drawing is optional. Add one only when it makes the card's point clearer than the words; leave the key out and the text takes the full width. Never add a drawing just to fill space.

When you do draw:

1. Read the card's text first and pick the **one idea** a reader should be able to guess from the drawing alone.
2. Write `// Shows: ...` directly above it.
3. Build the SVG inner markup (viewBox `0 0 220 130`) with the helpers in `site/js/art.js`: `L`, `box`, `circ`, `dot`, `travel`, `label`, `big`, `bars`. Tones: `'sage'`, `'clay'`, `'sand'`, `'blue'`.
4. **A moving dot needs a visible line under it**: pass `travel()` exactly the same path string as an `L()` in the same drawing, and keep that line clear of labels. `node tools/verify.mjs` fails otherwise.
5. Never reveal the answer in the `guess` drawing.
6. Keep it tidy. The checker rejects text that overlaps other text, has a line through it, crosses the edge of a box, or anything outside the 220 x 130 view (`tools/art-check.mjs`).

## 5. Curiosity & writing rules

- **Plain English**: short sentences, concrete words, no jargon without explanation.
- **Math**: wrap all formulas and variables in inline KaTeX `$...$` (remember to double-escape backslashes in JS strings, e.g. `'\\log_2 n'`).
- **Curiosity (`whyCare`, `story`, `guessFirst`)**:
  - Ask a genuinely surprising question in `guessFirst`.
  - Include **only facts you are certain of** — never guess or fabricate historical details.
  - Focus mostly on **ideas and mechanisms** rather than names and dates.
- **Never mention interviews or placements** anywhere in the file.

## 6. Checklist before finishing

1. File is saved at `site/data/problems/<slug>.js` matching the exact slug in `site/data/sheet.js`.
2. Slug is added to `WRITTEN` in `site/data/written.js`.
3. `makeInput()`, `expected(input)`, and `cppTest` are implemented and non-trivial.
4. Every branch of `generateSteps(input)` sets `result` on the last step.
5. All `pseudoLine`, `cppLine`, and ladder `added` indices are in bounds.
6. Every drawing that exists has a `// Shows: ...` comment, matches its card text, and the `guess` drawing does not spoil the answer.
7. No mention of interviews or placements; KaTeX `$...$` used for math.
8. Run `node tools/verify.mjs` and confirm `ALL PASS`, then open the page and step the animation to the end.

## 7. Block builder (automatic, but shapes your code)

"Build it with blocks" is generated automatically from `pseudo` and `cpp`; there is nothing extra to write. Each line is parsed into a reusable Scratch-style command block (`for`, `while`, `if`, `set`, `swap`, `append`, `return`, function calls and definitions, and similar) with blanks the learner fills in from a chip picker. Indentation decides what snaps inside what, and multi-statement lines (`a = 1; b = 2` or `a = 0, b = 0`) are split into separate blocks. So:

- Indent consistently (4 spaces in C++, 2 in pseudocode).
- Prefer clear statement forms (`for i from 0 to n - 1:`, `while ...`, `if ...`, `x = ...`, `swap a and b`, `append x to list`, `return ...`) so lines map to real command blocks instead of the generic fallback.
- Put `else` on its own `} else {` line in C++, and do not split one statement across multiple lines.
- Confirm with `node tools/verify.mjs` that every line round-trips cleanly and check the generic fallback count.

## 8. Answer first (questions the reader must answer)

The reader answers before being told. `site/data/problems/linear-search.js` is the model to copy.

A list of choices always has the same shape: exactly three, with the right one **written first** and marked `right: true`. The page shows them in a mixed order, so never try to vary the position yourself. Every choice needs a `why`: for a wrong one it names the mistake, for the right one it gives the reason. Do not start `why` with "Yes" or "No"; the page adds that.

```js
choices: [
  { text: 'Return $i$ at once', why: 'The task asks for the first position.', right: true },
  { text: 'Return the target', why: 'You already know the target.' }
]
```

| Where | Field | How many |
| --- | --- | --- |
| Steps | `choices` on each ladder rung | all six rungs, three choices each |
| Watch | `ask: { q, choices }` on a step from `generateSteps` | on the steps where a decision is made |
| Build (opens over the page) | `quiz: [{ q, choices }]` on the lesson | three short questions, including an edge case |

- `guessFirst` is different: its `choices` are three plain strings (no `why`), `correctIndex` points at the right one, and they are shown in the order written, so vary its position.
- A step with `ask` must not give the answer away in its own `say`; the next step may.
- Ask only what follows from what is on screen.
- Test understanding, not recall. Put the reader in a situation ("you are at position 3 and want 29") and make them decide. Wrong choices should be mistakes people really make.
- The quick test shows one card at a time, so each question must stand alone.
- `history` (a string on the lesson) appears in the Idea chapter. Include it only for facts you are certain of; if nobody is known to have invented the idea, say so or leave the field out.
- Write in everyday words and short sentences. Say what a symbol stands for the first time it appears.
- All of these are required for a new lesson; `node tools/verify.mjs` fails without them. It cannot tell whether an answer is true, so read `node tools/review.mjs <slug>` yourself.
- At most four `ask` steps in one run, and never on the last step.
