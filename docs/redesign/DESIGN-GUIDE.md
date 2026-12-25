# Redesign guide

How to design any page or lesson in the new look, including topics that are not written yet.

**Status: not built.** The live site still follows `docs/DESIGN.md`. Until the redesign is built, lesson writers should keep following `AGENTS.md` and `AUTHORING.md`, not this file.

**Figma:** [Invariant redesign](https://www.figma.com/design/gZEsZsTq8jkUR754mPCwBq), page "Version 2". Where this guide and Figma disagree, trust Figma for looks and this guide for rules.

## 1. The one rule

> **Loose things stand up. Settled things lie flat.**

Every lesson is a game of tiles on a green table. A raised tile can still move or change. When the algorithm is finished with it, it sinks into the table. The flat tiles are what the invariant is about.

The same rule covers the whole interface. If something is raised, you can press or drag it. If it is flat, it is finished or only for reading.

Before you make a tile flat, ask: **can a later step change this?** If yes, keep it raised. After four passes of insertion sort the first four cards are in order, but the next card may still go between them, so they stay raised, with a gap before the rest.

## 2. Tile states

| State | Looks like | Means | Step data that drives it |
| --- | --- | --- | --- |
| Loose | cream, thick side edge, soft shadow | not finished | the default |
| Lifted | loose, moved up 16 px | being looked at or dragged | `compare`, `lifted` |
| Marked | orange, thick side edge | the one that matters now | `active`, `special`, `graph.active`, `grid.active` |
| Settled | dark green, pressed in, pale number | will not change | `sorted`, `graph.done`, `grid.done` |
| Empty slot | thin outline | an answer will go here | cells left in a tray |
| Just added | settled, with a 3 px orange ring | written on this step | `trays[].active` |
| Face down | plain grey, no edge | lesson not written yet (home board only) | not in `written.js` |

- Use one orange tile at a time where you can. Two are fine when the step is about a pair.
- Never show a state by colour alone. Raised or flat, the ring and the name tag must still say it.
- The logo is the only place where a flat tile is orange.

## 3. Colours

| Name | Light | Dark | Used for |
| --- | --- | --- | --- |
| table | `#1D5743` | `#174636` | the table, right answers |
| settled | `#174635` | `#103528` | pressed-in tiles |
| tile | `#F8F6EC` | `#F8F6EC` | loose tiles, second buttons |
| tile-side | `#CFCBB9` | `#B9B5A3` | the edge under a loose tile |
| signal | `#FF6A3A` | `#FF6A3A` | "look here", and the main button |
| signal-side | `#C9431A` | `#C9431A` | the edge under anything orange |
| ground | `#EDF0EA` | `#101613` | page background |
| surface | `#FBFCF9` | `#19211D` | code, cards, choices |
| ink | `#14211B` | `#EEF1EA` | text |
| muted | `#55635B` | `#9DABA2` | second-level text |
| line | `#CDD5CC` | `#2E3934` | dividers |
| wash | `#D5E5DB` | `#1D3F32` | notes, newly written code lines |

- On the table, second-level text is `#BFD8CB`.
- Text on orange is always `#14211B`, never white.
- Block colours: loop `#8FC7AC`, set `#F2CE72`, if `#A9BEEB`, swap `#FF9A78`. Use them only for blocks.
- Texture is a grain you can barely see. The owner asked for less on the green, so do not turn it up.
- No gradients, glass, glow or extra accent colours.

## 4. Type and shape

- **Schibsted Grotesk** for all text. **DM Mono** for code, positions and variable names.
- Sizes: page title 72 (home 84), section 36, small heading 21, body 17, label 14, code 16 to 18.
- Table sentence: large and light, with the part that matters in bold.
- Corners: large tile 16, card 14, button 10, tag 7.
- Edge depth: large tile 10 px, button 5 px, small tile 3 px. Pressing a button moves it down by its edge depth.
- One orange button per screen. The next choice is cream. The least important is plain text.

## 5. The lesson page

The table stays on the left (880 px of a 1440 px screen) in every mode. The panel on the right changes.

| Mode | On the table | In the panel |
| --- | --- | --- |
| **Play** | the current step and the player controls | approach switcher, code, variables, then the question for this step |
| **Reason** | the moment the question is about | one question, its choices, the pseudocode so far |
| **Build** | the learner's program running on the tiles | blocks and the program. The panel is wider here |
| **Settled** (after the last step) | every tile flat | costs, common slips, practice links |

The table always reads top to bottom:

1. **One sentence** saying what happens on this step (`say`).
2. **The tiles**, as large as the space allows. The row fills the width.
3. **A tray**, if the algorithm keeps an answer, a map, a stack or a queue.
4. **What stays true**: one sentence that is true on this step. A tray can take its place when space is short.
5. **The controls**, or the one action for this screen.

To avoid empty space: make the tiles bigger first, then pin the last block of the panel to the bottom so its foot lines up with the table's foot. Do not fill space with decoration.

On a phone the table sits on top, the panel goes below it, and the player controls stay at the bottom.

## 6. Structures

Frames marked **drawn** are in Figma. The rest are rules for designing them when the topic comes up.

| Structure | How it looks | Goes flat when |
| --- | --- | --- |
| Row (**drawn**) | tiles with positions below | its place is final |
| Linked list (**drawn**) | tiles with arrows between them. `prev`, `curr`, `next` are tags under the tiles | its link has been rewired |
| Tree (**drawn**) | smaller tiles joined by plain lines that go behind them | the node has been written out or fully handled |
| Grid (**drawn**) | tiles in rows and columns, filling the width | the cell has been read or filled for good |
| Hash map (**drawn**) | a tray of pairs, number first and stored value after it | always flat, because it is stored. A hit gets the orange ring |
| Call stack (**drawn** with the tree) | a list in the panel, the running call on top in orange, the others saying what they wait for | never. A call leaves the list when it returns |
| Stack | an upright pile. Only the top tile is raised | it is under another tile |
| Queue | a row with "front" and "back" tags. Tiles leave at the front | it has left the queue |
| Heap | the tree on top, the same values as a row below. Both move together | it has been taken out into the answer |
| Graph | tiles placed freely, lines between them, weights in a small tag on the line | it has been visited, or its distance is final |
| DP table | a grid of empty slots that fill up. Ring the cells the new one reads from | as soon as it is filled, if it is never updated again |
| Trie | a tree of letter tiles. A tag marks the end of a word | the letter has been matched |
| Bits | a row of small tiles holding 0 or 1, positions counted from the right | the bit has been handled |

Two notes on flat tiles:

- **Arrows and lines** use three colours: cream for untouched, orange for the one changing now, `#8FD0B0` for done. A cut link is a gap.
- **A value that can come back** is not settled. In backtracking, a tile that is undone rises again. Show that, because it is the lesson.

## 7. Topics still to design

What to put on the table, and a sentence that could stay true. Check the sentence against the actual algorithm before using it.

| Topic | On the table | What stays true, for example |
| --- | --- | --- |
| Hashing | row and a map tray of counts | The map holds the count of every number read so far. |
| Binary Search | row. Tiles outside `low` to `high` lie flat, `mid` is orange | If the target is here, it is between low and high. |
| Strings | row of letter tiles | Depends on the problem. |
| Recursion | a row or tray of choices, call stack in the panel | The tray holds exactly the choices made on the way here. |
| Linked List | arrows and tags | Every link up to curr has been handled. |
| Bit Manipulation | one row of bits per number, lined up | Depends on the problem. |
| Greedy | tiles sorted first, then picked into a tray | The tray is the best choice for the tiles seen so far (only where that is proved). |
| Sliding Window and Two Pointer | the window stands up, tiles left behind lie flat | The window obeys the rule of the problem. |
| Stacks and Queues | the row, with an upright pile beside it | For a monotonic stack: the pile is in order from bottom to top. |
| Binary Trees | tree, output tray, call stack | Everything flat has been written out. |
| Binary Search Trees | tree. The side that is ruled out lies flat | If the value is in the tree, it is under this node. |
| Heaps | tree and row together | Between operations, every parent is at least as large as its children (max-heap). |
| Graphs | free layout, with a queue or stack tray | Depends on the algorithm. |
| Dynamic Programming | grid that fills up | Every filled cell holds the final answer to its smaller problem. |
| Tries | tree of letters | The path from the root spells the letters matched so far. |
| Advanced Strings | the pattern row sliding under the text row | Depends on the algorithm. |
| Maths | a row of numbers, or a grid | Depends on the problem. |

**When things do not fit:** keep examples to about 7 nodes or 8 tiles in a row. Rows of 9 to 12 use smaller tiles. Beyond that, choose a smaller example instead of shrinking further.

## 8. Small features

- **Approach switcher (drawn):** plain text tabs above the code, slower approach first. Changing it restarts the player.
- **Quick test (drawn):** one question at a time. The table shows tiles the learner can try the question on. A right answer goes flat and green. A wrong one loses its edge and keeps its explanation.
- **Break it (drawn):** the learner drags tiles, and a meter of small tiles shows the count against the highest possible.
- **Focus mode (not drawn):** hide the page header and the panel, and let the table fill the screen. One key press brings the panel back.
- **Sorting race (not drawn):** one short table per algorithm, stacked, with the same numbers. Count comparisons, not seconds.
- **Search (not drawn):** a surface panel over the page. Results use the small board tiles, so solved, ready and unwritten look the same as on the home page.

## 9. Movement

- Swap: tiles slide past each other in about 300 ms.
- Settle: the tile drops and its edge disappears in about 200 ms. This is the most important movement on the site, so nothing else moves at the same time.
- Lift: about 150 ms.
- With reduced motion on, change states at once with no sliding.
- Dragging must also work from the keyboard: focus a tile, then use the arrow keys.

## 10. Logo

Two loose tiles and one that has settled between them.

| File | Use |
| --- | --- |
| `logo-on-light.svg` | on light backgrounds, 24 px and up |
| `logo-on-dark.svg` | on the table and in dark mode, 24 px and up |
| `tab-icon.svg` | browser tab and anything under 24 px. It has no side edges and sits on a 16 px grid |

Keep space around the mark equal to one tile's width. Do not recolour, tilt or outline it.

## 11. Check before you call a screen done

- [ ] Every flat tile really is finished.
- [ ] "What stays true" is true on this exact step.
- [ ] The numbers, code line and variables come from the real lesson steps, not made up.
- [ ] Only one orange button, and as few orange tiles as possible.
- [ ] The state is clear without colour.
- [ ] It works in dark mode and at 390 px wide, with no sideways scrolling.
- [ ] Nothing was added only to fill space.
- [ ] Plain words, and no em dashes in interface text.
