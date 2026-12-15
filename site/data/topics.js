// All 19 topics in the learning journey. Every topic opens and lists all problems from sheet.js.
import SHEET from './sheet.js';

const TAGLINES = {
  'selection-sort': 'Find the smallest item left and place it at the front.',
  'bubble-sort': 'Compare neighbours and let the largest value float to the end.',
  'insertion-sorting': 'Pick the next card and slide it into its spot among the sorted ones.',
  'merge-sorting': 'Split the list in half until single items remain, then merge sorted halves.',
  'quick-sorting': 'Pick a pivot, put smaller values left and larger right, then repeat.',
  'recursive-bubble-sort': 'Bubble the biggest item to the end, then let recursion handle the shorter prefix.',
  'recursive-insertion-sort': 'Sort the first $n - 1$ items first, then slide the last item into place.'
};

const TOPIC_DEFS = [
  {
    id: 'sorting',
    name: 'Sorting',
    story:
      'Putting things in order is the oldest trick in computing. Once a list is sorted, searching becomes fast, duplicates sit side by side, and medians appear at the middle. These seven algorithms take you from simple swaps you would do by hand to divide-and-conquer methods used inside real standard libraries.'
  },
  {
    id: 'arrays',
    name: 'Arrays',
    story: 'Contiguous blocks of memory where indexing is instant, and clever scans replace nested loops.'
  },
  {
    id: 'hashing',
    name: 'Hashing',
    story: 'Turn values into direct table lookups so counting, matching, and prefix sums run in linear time.'
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    story: 'Cut the search space in half at every step — both on sorted arrays and on monotonic answer ranges.'
  },
  {
    id: 'strings',
    name: 'Strings',
    story: 'Work with characters, nesting, conversions, and substrings without wasting passes.'
  },
  {
    id: 'recursion',
    name: 'Recursion',
    story: 'Break a problem into smaller copies of itself, and explore choices cleanly with backtracking.'
  },
  {
    id: 'linked-list',
    name: 'Linked List',
    story: 'Nodes wired together by pointers, where rewiring links replaces shifting whole arrays.'
  },
  {
    id: 'bit-manipulation',
    name: 'Bit Manipulation',
    story: 'Operate directly on binary digits to test, flip, count, and cancel numbers in constant time.'
  },
  {
    id: 'greedy',
    name: 'Greedy',
    story: 'Make the locally best choice at each step when a clear exchange argument guarantees it stays optimal.'
  },
  {
    id: 'sliding-window',
    name: 'Sliding Window and Two Pointer',
    story: 'Move two boundaries across a sequence so each element enters and leaves the window at most once.'
  },
  {
    id: 'stacks-queues',
    name: 'Stacks and Queues',
    story: 'Control what leaves next — last-in or first-in — and use monotonic stacks to find nearest bounds fast.'
  },
  {
    id: 'binary-trees',
    name: 'Binary Trees',
    story: 'Branching structures where traversals, heights, views, and paths build naturally from left and right subtrees.'
  },
  {
    id: 'bst',
    name: 'Binary Search Trees',
    story: 'Ordered binary trees where every comparison steers you strictly left or right.'
  },
  {
    id: 'heaps',
    name: 'Heaps',
    story: 'Keep the smallest or largest item always on top while inserting and removing in logarithmic time.'
  },
  {
    id: 'graphs',
    name: 'Graphs',
    story: 'Model networks of nodes and edges for traversals, cycles, shortest paths, and spanning trees.'
  },
  {
    id: 'dp',
    name: 'Dynamic Programming',
    story: 'Remember answers to overlapping subproblems so exponential branching collapses into polynomial tables.'
  },
  {
    id: 'tries',
    name: 'Tries',
    story: 'Share common prefixes in a tree of characters or bits for fast dictionary and XOR queries.'
  },
  {
    id: 'advanced-strings',
    name: 'Advanced Strings',
    story: 'Match patterns in linear time using rolling hashes, prefix functions, and Z-arrays.'
  },
  {
    id: 'maths',
    name: 'Maths',
    story: 'Number-theory workhorses like sieves and prime factorisation for fast range queries.'
  }
];

export const TOPICS = TOPIC_DEFS.map((def) => {
  const raw = Array.isArray(SHEET[def.id]) ? SHEET[def.id] : [];
  const problems = raw.map((item) => ({
    ...item,
    tagline: TAGLINES[item.slug] || ''
  }));
  return {
    ...def,
    open: true,
    count: problems.length,
    problems
  };
});

export function getTopic(id) {
  return TOPICS.find((t) => t.id === id) || null;
}

export function findProblemInSheet(slug) {
  for (const topic of TOPICS) {
    const item = topic.problems.find((p) => p.slug === slug);
    if (item) {
      return { topic, item };
    }
  }
  return null;
}
