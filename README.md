<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/logo-light.svg" />
    <img alt="Invariant" src="./assets/logo-light.svg" width="340" />
  </picture>

  <p>
    <strong>Algorithms you can see, then build: from paper intuition to pseudocode and C++.</strong>
  </p>

  <p>
    <a href="https://invariant.curiousvolt.com"><img src="https://img.shields.io/badge/website-live-8BA58B?style=flat&labelColor=2B2723" alt="Website" /></a>
    <a href="#curriculum-progress"><img src="https://img.shields.io/badge/lessons-41%2F412-3E6141?style=flat&labelColor=2B2723" alt="Lessons Ready" /></a>
    <a href="./AUTHORING.md"><img src="https://img.shields.io/badge/authoring-guide-88A0BA?style=flat&labelColor=2B2723" alt="Authoring Guide" /></a>
    <a href="https://github.com/curiousvolt/invariant/issues"><img src="https://img.shields.io/badge/issues-open-C48B79?style=flat&labelColor=2B2723" alt="GitHub Issues" /></a>
  </p>
</div>

<br />

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/preview-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/preview-light.svg" />
    <img alt="Invariant app interface showing Selection Sort animation beside synced pseudocode" src="./assets/preview-light.svg" width="100%" />
  </picture>
</div>

<br />

<!-- CORE SECTION -->
## Overview

Invariant is a zero-dependency, static web platform teaching data structures and algorithms from Sorting onward (412 problems across 19 topics). Built like a table of number tiles you can move, for curious learners who understand an algorithm on paper and want to turn that intuition into working pseudocode and C++, every lesson is answer-first, interactive, and verified against compiled C++ tests.

* **Three ways into every lesson** — Every written problem has *Play*, *Reason*, and *Build*, asking choices before revealing answers.
* **The invariant made visible** — Tiles sink flat into the table once they are settled, alongside live-highlighted pseudocode and C++, covering arrays, matrices, trays, call stacks, linked lists, and trees.
* **Scratch-style block builder** — Snap reusable command blocks together with fillable blanks, take standalone quick tests, and try *Break it* worst-case challenges.
* **Verified end-to-end** — Every lesson's JavaScript step generator is tested on randomized inputs, its SVG art is geometry-checked, and its C++17 solution is compiled and run with `g++`.

**Built with:** Vanilla ES Modules · HTML5 & CSS · KaTeX · Node.js Verification CLI · C++17 (`g++`)

<table width="100%">
  <thead>
    <tr>
      <th width="896" align="left">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./assets/icon-tip-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="./assets/icon-tip-light.svg" />
          <img alt="" src="./assets/icon-tip-light.svg" width="14" align="absmiddle" />
        </picture>
        &nbsp;Tip
      </th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>
        Press <code>/</code> or <code>Ctrl+K</code> anywhere on <a href="https://invariant.curiousvolt.com">invariant.curiousvolt.com</a> to search all 412 problems. Solved marks, theme preference, and resume bookmarks stay private in your browser's <code>localStorage</code>.
      </td>
    </tr>
  </tbody>
</table>

---

<!-- AUTHORING WORKFLOW -->
## Authoring & Scaling Workflow

Invariant includes a two-role AI authoring pipeline ([`AGENTS.md`](./AGENTS.md), [`AUTHORING.md`](./AUTHORING.md), [`docs/DESIGN.md`](./docs/DESIGN.md), and [`docs/SCALING.md`](./docs/SCALING.md)) where one model writes a section one problem at a time and a second model verifies correctness before anything is pushed.

**Copy-paste prompt for the Builder agent:**

```text
Read AGENTS.md, AUTHORING.md and docs/SCALING.md, then build the next section as the builder. Do not push or deploy.
```

**Copy-paste prompt for the Reviewer agent:**

```text
Read AGENTS.md and docs/SCALING.md, then check the last section as the reviewer.
```

---

<!-- CONDITIONAL SECTION: Include for multi-component projects -->
## Architecture

```mermaid
%%{init: {
  'look': 'classic',
  'theme': 'base',
  'themeVariables': {
    'fontFamily': 'Space Grotesk, Inter, system-ui, sans-serif',
    'primaryColor': '#2B2723',
    'primaryTextColor': '#ECE5D8',
    'primaryBorderColor': '#86A286',
    'lineColor': '#A39B8D',
    'secondaryColor': '#282420',
    'tertiaryColor': '#1F1C19'
  }
}}%%
flowchart LR
    A@{ shape: docs, label: "Lesson Modules" } --> B{{Verify & g++ Tests}}
    A --> C[(Curriculum Sheet)]
    C --> D[[Player & Block Engine]]
    D --> E@{ shape: cloud, label: "Static Web App" }

    classDef sage fill:#2B2723,stroke:#86A286,stroke-width:1.5px,color:#ECE5D8
    classDef blue fill:#2B2723,stroke:#8CA3BC,stroke-width:1.5px,color:#ECE5D8
    classDef sand fill:#2B2723,stroke:#CBB78B,stroke-width:1.5px,color:#ECE5D8
    classDef clay fill:#2B2723,stroke:#C28F7E,stroke-width:1.5px,color:#ECE5D8

    class A,E sage
    class B blue
    class C sand
    class D clay
```

---

<!-- CORE SECTION -->
## Quick Start

<table width="100%">
  <thead>
    <tr>
      <th width="896" align="left">Prerequisites</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>
        <strong>Node.js 20+</strong> &nbsp;·&nbsp; <strong>g++ (C++17)</strong> <em>(required only for running <code>tools/verify.mjs</code>)</em>
      </td>
    </tr>
  </tbody>
</table>

```bash
# Clone the repository
git clone https://github.com/curiousvolt/invariant.git
cd invariant

# Start the no-cache local preview server at http://127.0.0.1:8766
node tools/serve.mjs
```

<table width="100%">
  <tbody>
    <tr>
      <td width="896">
        <details>
          <summary><strong>CLI Tooling &amp; Verification Commands</strong></summary>
          <br />
          <table width="100%">
            <thead>
              <tr>
                <th width="260" align="left">Command</th>
                <th width="610" align="left">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>node tools/serve.mjs</code></td>
                <td>Serves <code>site/</code> locally on <code>http://127.0.0.1:8766</code> with caching disabled</td>
              </tr>
              <tr>
                <td><code>node tools/verify.mjs</code></td>
                <td>Validates every lesson's steps, choices, block round-trip, SVG layout, and compiles/runs C++17 tests</td>
              </tr>
              <tr>
                <td><code>node tools/review.mjs &lt;slug&gt;</code></td>
                <td>Prints all questions, marked answers, explanations, and step prompts for human or model review</td>
              </tr>
              <tr>
                <td><code>node tools/todo.mjs</code></td>
                <td>Lists the next unwritten topic section and its problem slugs in batches of 8</td>
              </tr>
            </tbody>
          </table>
        </details>
      </td>
    </tr>
  </tbody>
</table>

<table width="100%">
  <tbody>
    <tr>
      <td width="896">
        <details>
          <summary><strong>Local Authoring &amp; Verification Workflow</strong></summary>
          <br />
          <pre lang="bash"><code>node tools/todo.mjs                 # Check the next unwritten problems
node tools/verify.mjs               # Confirm ALL PASS (needs Node 20+ and g++)
node tools/review.mjs linear-search # Audit choices, answers, and step questions
node tools/serve.mjs                # Preview animations and blocks at 127.0.0.1:8766</code></pre>
        </details>
      </td>
    </tr>
  </tbody>
</table>

<table width="100%">
  <tbody>
    <tr>
      <td width="896">
        <details>
          <summary><strong>Project Structure</strong></summary>
          <br />
          <pre><code>.
├── assets/            # Theme-aware logo lockups, tip icons, and exact app UI preview SVGs
├── docs/
│   ├── DESIGN.md      # Settled layout, typography, and interaction rules
│   └── SCALING.md     # Two-role Builder / Reviewer workflow for new sections
├── site/
│   ├── css/           # Modular styles (base, home, topic, problem, player, blocks)
│   ├── data/
│   │   ├── problems/  # One self-contained ES module per written lesson (41 ready)
│   │   ├── sheet.js   # Full 19-topic, 412-problem curriculum registry
│   │   ├── topics.js  # Topic metadata, descriptions, and helpers
│   │   └── written.js # Active set of interactive lesson slugs
│   ├── js/            # Router, player, graph-view, blocks, choices, focus, race, search
│   ├── favicon.svg    # Invariant loop-and-diamond brand mark
│   └── index.html     # Static entry point with pinned KaTeX CDN
├── tools/             # Local server, full verifier, review printer, art geometry checker
├── AGENTS.md          # Single source of instructions for coding agents
├── AUTHORING.md       # Lesson schema, art rules, and answer-first guide
├── LICENSE            # MIT license
├── README.md          # Project documentation
└── SECURITY.md        # Vulnerability reporting policy</code></pre>
        </details>
      </td>
    </tr>
  </tbody>
</table>

---

<!-- CONDITIONAL SECTION: Curriculum Progress -->
## Curriculum Progress

<table width="100%">
  <thead>
    <tr>
      <th width="260" align="left">Topic</th>
      <th width="140" align="center">Ready</th>
      <th width="366" align="left">Coverage</th>
      <th width="130" align="center">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Sorting</strong></td>
      <td align="center"><code>7 / 7</code></td>
      <td>All iterative &amp; recursive sorts, plus Sorting Race &amp; The Wall</td>
      <td align="center"><img src="https://img.shields.io/badge/complete-3E6141?style=flat" alt="Complete" /></td>
    </tr>
    <tr>
      <td><strong>Arrays</strong></td>
      <td align="center"><code>32 / 32</code></td>
      <td>Fundamentals, logic building, matrices, and hard FAQs</td>
      <td align="center"><img src="https://img.shields.io/badge/complete-3E6141?style=flat" alt="Complete" /></td>
    </tr>
    <tr>
      <td><strong>Linked List</strong></td>
      <td align="center"><code>1 / 49</code></td>
      <td>Reference node-and-edge lesson (<code>reverse-a-ll</code>)</td>
      <td align="center"><img src="https://img.shields.io/badge/in_progress-C48B79?style=flat" alt="In Progress" /></td>
    </tr>
    <tr>
      <td><strong>Binary Trees</strong></td>
      <td align="center"><code>1 / 32</code></td>
      <td>Reference tree layout lesson (<code>inorder-traversal</code>)</td>
      <td align="center"><img src="https://img.shields.io/badge/in_progress-C48B79?style=flat" alt="In Progress" /></td>
    </tr>
    <tr>
      <td><strong>Hashing</strong></td>
      <td align="center"><code>0 / 6</code></td>
      <td>Next section queued in <code>tools/todo.mjs</code></td>
      <td align="center"><img src="https://img.shields.io/badge/next-88A0BA?style=flat" alt="Next" /></td>
    </tr>
    <tr>
      <td><strong>Binary Search</strong></td>
      <td align="center"><code>0 / 32</code></td>
      <td>Fundamentals, logic building, search on answers, and 2D arrays</td>
      <td align="center"><img src="https://img.shields.io/badge/planned-675F53?style=flat" alt="Planned" /></td>
    </tr>
    <tr>
      <td><strong>13 Remaining Topics</strong></td>
      <td align="center"><code>0 / 254</code></td>
      <td>Strings, Recursion, Bit Manipulation, Greedy, Sliding Window, Stacks &amp; Queues, BST, Heaps, Graphs, DP, Tries, Advanced Strings, Maths</td>
      <td align="center"><img src="https://img.shields.io/badge/planned-675F53?style=flat" alt="Planned" /></td>
    </tr>
  </tbody>
</table>

---

<!-- CONDITIONAL SECTION: Include for active feature tracking -->
## Roadmap

- [x] Zero-build static engine with synced animation player, KaTeX math, and light/dark themes
- [x] Play, Reason, Build: three-mode answer-first lesson layout, Scratch-style block builder, and Focus mode
- [x] Node-and-edge renderer (`graph-view.js`) for linked lists, trees, heaps, tries, and graphs
- [x] Complete Sorting (`7 / 7`) and Arrays (`32 / 32`) sections plus reference linked-list and tree lessons
- [x] End-to-end verification suite (`g++` C++17 runner, SVG art geometry checker, and review CLI)
- [ ] Author Hashing (`6`) and Binary Search (`32`) sections
- [ ] Complete remaining curriculum tracks through Dynamic Programming, Graphs, and Maths

---

<!-- CORE SECTION -->
## Contributing & Community

* **Bug reports & lesson corrections:** Open an issue in [GitHub Issues](https://github.com/curiousvolt/invariant/issues).
* **Authoring new lessons:** Follow [`AUTHORING.md`](./AUTHORING.md), [`AGENTS.md`](./AGENTS.md), and [`docs/SCALING.md`](./docs/SCALING.md), and verify with `node tools/verify.mjs` before opening a pull request.
* **Design guidelines:** Review [`docs/DESIGN.md`](./docs/DESIGN.md) before proposing UI or layout changes.
* **Security vulnerabilities:** Please review [`SECURITY.md`](./SECURITY.md) before disclosing.
* **Curriculum credit:** Problem ordering and practice links follow Striver's A2Z DSA sheet on [takeUforward](https://takeuforward.org/); all explanations, animations, questions, and code are authored independently.

---

<!-- CORE SECTION -->
<div align="center">
  <p>
    Released under the <a href="./LICENSE">MIT License</a>.
  </p>

  <p>
    <a href="#curriculum-progress"><img src="https://img.shields.io/badge/lessons-41%2F412-3E6141?style=flat&labelColor=2B2723" alt="Lessons" /></a>
    <a href="#curriculum-progress"><img src="https://img.shields.io/badge/topics-19-88A0BA?style=flat&labelColor=2B2723" alt="Topics" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-D6C193?style=flat&labelColor=2B2723" alt="MIT License" /></a>
    <a href="./site/index.html"><img src="https://img.shields.io/badge/deps-zero-C48B79?style=flat&labelColor=2B2723" alt="Zero Dependencies" /></a>
  </p>
</div>
