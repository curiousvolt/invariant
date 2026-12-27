// Registry of problem slugs that have a full interactive data file in data/problems/<slug>.js.
// Add a slug here whenever a new problem data file is added.

export const WRITTEN = new Set([
  'selection-sort',
  'bubble-sort',
  'insertion-sorting',
  'merge-sorting',
  'quick-sorting',
  'recursive-bubble-sort',
  'recursive-insertion-sort',
  'linear-search',
  'largest-element',
  'second-largest-element',
  'maximum-consecutive-ones',
  'left-rotate-array-by-one',
  'left-rotate-array',
  'move-zeros-to-end',
  'remove-duplicates-from-sorted-array',
  'find-missing-number',
  'union-of-two-sorted-arrays',
  'intersection-of-two-sorted-arrays',
  'majority-element-i',
  'leaders-in-an-array',
  'rearrange-array-elements-by-sign',
  'print-the-matrix-in-spiral-manner',
  'pascals-triangle-i',
  'pascals-triangle-ii',
  'pascals-triangle-iii',
  'rotate-matrix-by-90-degrees',
  'set-matrix-zeroes',
  'two-sum',
  '3-sum',
  '4-sum',
  "sort-an-array-of-0's-1's-and-2's",
  "kadane's-algorithm",
  'next-permutation',
  'majority-element-ii',
  'find-the-repeating-and-missing-number',
  'count-inversions',
  'reverse-pairs',
  'maximum-product-subarray-in-an-array',
  'merge-two-sorted-arrays-without-extra-space',
  'reverse-a-ll',
  'inorder-traversal',
  'basic-hashing',
  'longest-consecutive-sequence-in-an-array',
  'top-k-frequent-elements',
  'longest-subarray-with-sum-k'
]);

export function isWritten(slug) {
  return WRITTEN.has(slug);
}
