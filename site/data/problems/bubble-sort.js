import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'bubble-sort',
  topic: 'sorting',
  title: 'Bubble Sort',
  summary: 'Walk through the list swapping neighbours that are the wrong way round, so the biggest item left moves to the right end.',
  defaultNumbers: [18, 7, 25, 7, 12, 4],
  makeInput() {
    const nums = Array.from({ length: 6 }, () => 2 + Math.floor(Math.random() * 48));
    if (Math.random() < 0.5) nums[3] = nums[1];
    if (nums.every((v, i) => i === 0 || nums[i - 1] <= v)) {
      const t = nums[0]; nums[0] = nums[5]; nums[5] = t;
      if (nums[0] === nums[5]) nums[0] = Math.min(49, nums[0] + 7);
    }
    return nums;
  },
  expected(input) {
    return [...input].sort((a, b) => a - b);
  },
  art: {
    // Shows: a local window around just two neighbours swapping, then sliding one step right
    why:
      box(16, 48, 30, 34) +
      box(54, 48, 30, 34, 'clay') +
      box(92, 48, 30, 34, 'sage') +
      box(130, 48, 30, 34) +
      box(168, 48, 30, 34) +
      L('M48 38H128V90H48Z', 'stroke-dasharray="4 3"') +
      L('M69 44Q88 24 107 44') +
      L('M107 86Q88 104 69 86') +
      L('M132 65H160') +
      L('M154 60L160 65L154 70') +
      travel('M69 44Q88 24 107 44', 'clay') +
      label(88, 20, 'fix 2 neighbours') +
      label(110, 118, 'slide right'),
    // Shows: a parallel sorting network with horizontal wires and simultaneous pair comparators
    story:
      L('M20 24H200M20 52H200M20 80H200M20 108H200') +
      L('M62 24V52M62 80V108') +
      dot(62, 24, 'sage') + dot(62, 52, 'sage') +
      dot(62, 80, 'clay') + dot(62, 108, 'clay') +
      L('M112 52V80') +
      dot(112, 52, 'blue') + dot(112, 80, 'blue') +
      L('M162 24V52M162 80V108') +
      dot(162, 24, 'sage') + dot(162, 52, 'sage') +
      dot(162, 80, 'clay') + dot(162, 108, 'clay') +
      label(110, 124, 'parallel pairs'),
    // Shows: an already-sorted staircase of bars with a scanner sweeping pairs toward a ? checks gate
    guess:
      bars([18, 28, 38, 48, 58, 68], ['sage', 'sage', 'sage', 'sage', 'sage', 'sage'], { x0: 18, baseY: 96, w: 18, gap: 6 }) +
      L('M27 72L51 62L75 52L99 42L123 32L147 22', 'stroke-dasharray="3 3"') +
      box(160, 44, 48, 30, 'sand') +
      label(184, 63, '? checks') +
      label(84, 116, 'already sorted')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {{}, {1}, {2, 1}, {3, 3, 3}, {1, 2, 3, 4}, {5, 4, 3, 2, 1}, {-4, 0, -4, 9}};',
    '  for (auto a : fixed) { auto b = a; sort(b.begin(), b.end()); sortArray(a); if (a != b) return 1; }',
    '  for (int t = 0; t < 200; t++) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 50 - 10;',
    '    auto b = a; sort(b.begin(), b.end()); sortArray(a);',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Bubble sort builds a whole sort out of one tiny rule: if two neighbours are the wrong way round, swap them.',
    uses: [
      {
        title: 'Noticing a sorted list quickly',
        detail: 'With the early stop, one pass with no swaps shows the list is already in order.'
      },
      {
        title: 'Seeing what "stable" means',
        detail: 'Equal neighbours are never swapped, so items with the same value stay in their original order. A sort that does this is called stable.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Donald Knuth, a well-known computer scientist, wrote that bubble sort "seems to have nothing to recommend it, except a catchy name and the fact that it leads to some interesting theoretical problems." Still, its little rule of fixing neighbours is useful in special hardware, where many separate pairs can be compared at the same moment.'
  },
  guessFirst: {
    question: 'You give early-exit bubble sort a list of $1{,}000$ numbers that is secretly already in order. How many times does it compare two numbers before it stops?',
    choices: [
      '$0$ times',
      '$999$ times',
      '$499{,}500$ times'
    ],
    correctIndex: 1,
    explanation: 'It must look at every neighbouring pair once to be sure nothing is out of order. That is $999$ pairs. It saw no swap, so it stops. The plain version would go on to make $499{,}500$ comparisons.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'plain',
      name: 'Plain',
      wasteful: null,
      idea: 'On each walk, compare every pair of neighbours from left to right, as far as the unsorted part goes. The biggest unsorted item ends up on the right.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for end from n - 1 down to 1:',
        '  for j from 0 to end - 1:',
        '    if a[j] > a[j + 1]:',
        '      swap a[j] and a[j + 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int end = n - 1; end >= 1; --end) {',
        '        for (int j = 0; j < end; ++j) {',
        '            if (a[j] > a[j + 1]) {',
        '                swap(a[j], a[j + 1]);',
        '            }',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You may only compare two cards that sit side by side. What plan will order the whole row?',
          answer: 'Walk from left to right and swap any two neighbours that are in the wrong order. Do this again and again.',
          choices: [
            { text: 'Walk along once, swapping wrong neighbours', why: 'One walk places the biggest item, but others can still be out of order.' },
            { text: 'Walk along again and again, swapping wrong neighbours', why: 'Every walk moves big items right, until nothing is out of place.', right: true },
            { text: 'Swap every neighbouring pair, whatever the values', why: 'That breaks pairs that were already in order.' }
          ],
          code: [
            'sweep across the list and swap neighbors that are out of order'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'After one walk from left to right, what do you know for sure?',
          answer: 'The biggest item is now at the right end. So the next walk can stop one place earlier. We call that stopping place $\\text{end}$.',
          choices: [
            { text: 'The smallest item is now at the left end', why: 'A small item moves only one step left in each walk.' },
            { text: 'The biggest item is at the right end', why: 'Whenever you meet it, you keep swapping it rightwards.', right: true },
            { text: 'The whole list is sorted', why: 'Only the biggest item is sure to be placed.' }
          ],
          code: [
            'for each shrinking right boundary end:',
            '  sweep neighbors from left up to end'
          ],
          added: [0, 1]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'During one walk you are at position $j$. Which two items do you look at?',
          answer: 'The pair $a[j]$ and $a[j + 1]$, then you move $j$ one step right. ($a$ is the list.)',
          choices: [
            { text: '$a[j]$ and $a[j + 1]$, side by side', why: 'Only neighbours are compared, one pair after another.', right: true },
            { text: '$a[j]$ and the last item', why: 'That is a different method. Here only neighbours meet.' },
            { text: '$a[0]$ and $a[j]$', why: 'Comparing with the first item does not push big items right.' }
          ],
          code: [
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Each walk is one place shorter than the last. What must you keep track of?',
          answer: 'The number of items $n$, the last place still unsorted ($\\text{end}$), and the current pair position $j$.',
          choices: [
            { text: 'The length, where this walk ends, and where you are', why: 'These say which pair is next and when to stop.', right: true },
            { text: 'Every swap made so far', why: 'Past swaps are already done and tell you nothing new.' },
            { text: 'The biggest value seen so far, in its own variable', why: 'The swaps carry the biggest item along in the list itself.' }
          ],
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'Your pair is $7$ on the left and $7$ on the right. When should a pair be swapped?',
          answer: 'Only when the left one is bigger: $a[j] > a[j + 1]$. Equal items stay as they are.',
          choices: [
            { text: 'When the left is smaller', why: 'That would sort from largest to smallest.' },
            { text: 'Only when the left is strictly bigger', why: 'Equal items are already in order, so they keep their places.', right: true },
            { text: 'When the left is bigger or equal', why: 'Swapping two equal items is wasted work and changes their order.' }
          ],
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]'
          ],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'The list has $n$ items and you compare $a[j]$ with $a[j + 1]$. What is the last $j$ you may use in a walk that ends at $\\text{end}$?',
          answer: '$j = \\text{end} - 1$, so that $j + 1$ is exactly $\\text{end}$. $\\text{end}$ itself goes from $n - 1$ down to $1$.',
          choices: [
            { text: '$\\text{end} - 1$', why: 'Then the right item of the pair is at $\\text{end}$.', right: true },
            { text: '$\\text{end}$', why: 'Then $j + 1$ goes past the part being sorted, and on the first walk past the list.' },
            { text: '$\\text{end} - 2$', why: 'The last pair would never be compared.' }
          ],
          code: [
            'n = length of a',
            'for end from n - 1 down to 1:',
            '  for j from 0 to end - 1:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]'
          ],
          added: [1, 2]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const sorted = [];
        let asks = 0;
        const pairAsk = (x, y) => ({
          q: `The left one is ${x} and the right one is ${y}. What do you do with this pair?`,
          choices: [
            { text: 'Swap the two', why: x > y ? `${x} is bigger than ${y}, so it belongs on the right.` : `${x} is not bigger than ${y}.`, right: x > y },
            { text: 'Leave them and move on', why: x > y ? `${x} is bigger than ${y}, so they are the wrong way round.` : 'They are already in order.', right: !(x > y) },
            { text: 'Go back to the start of the list', why: 'A walk only moves forward. Anything missed is caught on a later walk.' }
          ]
        });

        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. Each walk carries the biggest unsorted item to the right.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {}
        });

        for (let end = n - 1; end >= 1; end--) {
          steps.push({
            items: snap(),
            say: `Start a walk that stops at position end = ${end}.`,
            vars: { n, end },
            pseudoLine: 1,
            cppLine: 6,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });

          for (let j = 0; j < end; j++) {
            const needSwap = arr[j].val > arr[j + 1].val;
            const asked = asks++ < 3;

            steps.push({
              items: snap(),
              say: asked
                ? `Compare a[${j}] (${arr[j].val}) and a[${j + 1}] (${arr[j + 1].val}).`
                : needSwap
                  ? `Compare a[${j}] (${arr[j].val}) and a[${j + 1}] (${arr[j + 1].val}). Left is bigger, so swap them.`
                  : `Compare a[${j}] (${arr[j].val}) and a[${j + 1}] (${arr[j + 1].val}). Already in order.`,
              ...(asked && { ask: pairAsk(arr[j].val, arr[j + 1].val) }),
              vars: { n, end, j },
              pseudoLine: 3,
              cppLine: 8,
              active: [],
              compare: [j, j + 1],
              swapping: [],
              sorted: [...sorted],
              special: {}
            });

            if (needSwap) {
              const tmp = arr[j];
              arr[j] = arr[j + 1];
              arr[j + 1] = tmp;

              steps.push({
                items: snap(),
                say: `Swapped positions ${j} and ${j + 1}.`,
                vars: { n, end, j },
                pseudoLine: 4,
                cppLine: 9,
                active: [],
                compare: [],
                swapping: [j, j + 1],
                sorted: [...sorted],
                special: {}
              });
            }
          }

          sorted.push(end);
          steps.push({
            items: snap(),
            say: `The walk is over. ${arr[end].val} is now in its final place at position ${end}.`,
            vars: { n, end },
            pseudoLine: 1,
            cppLine: 6,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });
        }

        if (n > 0) {
          sorted.push(0);
        }

        steps.push({
          items: snap(),
          say: 'All walks are done. The list is sorted.',
          vars: { n },
          pseudoLine: 1,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    },
    {
      id: 'early-exit',
      name: 'Early exit',
      wasteful: 'Plain bubble sort keeps walking through the list even after it is already sorted.',
      idea: 'Keep a yes/no note called swapped during each walk. If a whole walk makes no swap, no pair is out of order, so stop.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for end from n - 1 down to 1:',
        '  swapped = false',
        '  for j from 0 to end - 1:',
        '    if a[j] > a[j + 1]:',
        '      swap a[j] and a[j + 1]',
        '      swapped = true',
        '  if not swapped:',
        '    break'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int end = n - 1; end >= 1; --end) {',
        '        bool swapped = false;',
        '        for (int j = 0; j < end; ++j) {',
        '            if (a[j] > a[j + 1]) {',
        '                swap(a[j], a[j + 1]);',
        '                swapped = true;',
        '            }',
        '        }',
        '        if (!swapped) {',
        '            break;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Halfway through your work the row is already in order. How could you find that out and stop?',
          answer: 'Do the same walks, but stop after a walk that needed no swap.',
          choices: [
            { text: 'Stop when a full walk makes no swap', why: 'A walk without swaps means every neighbouring pair is in order.', right: true },
            { text: 'Stop when one pair needs no swap', why: 'Later pairs could still be wrong.' },
            { text: 'Stop when the first item is the smallest', why: 'The rest of the list could still be mixed up.' }
          ],
          code: [
            'sweep and swap out-of-order neighbors; stop if a sweep makes no swaps'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'A walk has just made two swaps. What happens next?',
          answer: 'Another walk, one place shorter.',
          choices: [
            { text: 'Walk again, one place shorter', why: 'Only a walk with no swaps proves the list is sorted.', right: true },
            { text: 'Stop, since the swaps fixed things', why: 'Fixing some pairs can leave others wrong.' },
            { text: 'Walk again over the last two items only', why: 'The trouble can be anywhere in the unsorted part.' }
          ],
          code: [
            'for each shrinking right boundary end:',
            '  sweep neighbors from left up to end',
            '  stop early if nothing moved'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'What does one walk do in this version?',
          answer: 'It visits each neighbouring pair up to $\\text{end}$ and fixes the wrong ones.',
          choices: [
            { text: 'It compares every item with every other item', why: 'A walk only compares neighbours.' },
            { text: 'It checks each neighbouring pair up to $\\text{end}$', why: 'The walk is the same as before, with one extra note taken.', right: true },
            { text: 'It looks for the first wrong pair and then stops', why: 'The walk must go on to move big items to the end.' }
          ],
          code: [
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed',
            '  stop early if nothing moved'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'At the end of a walk you must answer "did anything move?". How do you know?',
          answer: 'Set a flag $\\text{swapped}$ to false before the walk, and to true on any swap. A flag is a variable that is just yes or no.',
          choices: [
            { text: 'Reset a yes/no flag before each walk and set it on a swap', why: 'One flag answers the question for this walk alone.', right: true },
            { text: 'Compare the list with a saved copy of it', why: 'This works but costs extra memory and time.' },
            { text: 'Set a yes/no flag once, before all the walks', why: 'After the first swap it stays yes, so you never stop early.' }
          ],
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  swapped = false',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed and mark swapped = true',
            '  stop early if swapped is still false'
          ],
          added: [0, 2, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'A walk ends with $\\text{swapped}$ still false. What does that tell you?',
          answer: 'No pair was out of order, so break out of the loop.',
          choices: [
            { text: 'The list is sorted, so stop', why: 'Every neighbouring pair passed the check.', right: true },
            { text: 'Something went wrong with the flag', why: 'False is normal when nothing needed moving.' },
            { text: 'Only the last item is in place', why: 'A walk without any swap says much more than that.' }
          ],
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  swapped = false',
            '  for each neighbor pair starting at j:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  if not swapped:',
            '    break'
          ],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'For a list of one item, how many walks happen?',
          answer: 'None. $\\text{end}$ starts at $n - 1 = 0$, which is below $1$. In general $\\text{end}$ goes from $n - 1$ down to $1$ and $j$ from $0$ to $\\text{end} - 1$.',
          choices: [
            { text: 'It crashes, since there is no $a[j + 1]$', why: 'The loop never starts, so nothing is read.' },
            { text: 'None, because the loop never starts', why: 'One item is already sorted.', right: true },
            { text: 'One, to check that it is sorted', why: 'There is no pair to compare, and the loop does not even start.' }
          ],
          code: [
            'n = length of a',
            'for end from n - 1 down to 1:',
            '  swapped = false',
            '  for j from 0 to end - 1:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  if not swapped:',
            '    break'
          ],
          added: [1, 3]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const sorted = [];

        const snap = () => arr.map((it) => ({ ...it }));
        let asks = 0;
        let askedPassEnd = false;

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. We will note whether anything moved, so we can stop as soon as the list is sorted.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {}
        });

        let exitedEarly = false;

        for (let end = n - 1; end >= 1; end--) {
          let swapped = false;

          steps.push({
            items: snap(),
            say: `Start a walk up to position ${end} and set swapped = false.`,
            vars: { n, end, swapped },
            pseudoLine: 2,
            cppLine: 7,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });

          for (let j = 0; j < end; j++) {
            const needSwap = arr[j].val > arr[j + 1].val;
            const asked = asks < 2;
            if (asked) asks++;
            const x = arr[j].val;
            const y = arr[j + 1].val;

            steps.push({
              items: snap(),
              say: asked
                ? `Compare a[${j}] (${x}) and a[${j + 1}] (${y}).`
                : needSwap
                  ? `Compare a[${j}] (${x}) and a[${j + 1}] (${y}). Left is bigger, so swap them.`
                  : `Compare a[${j}] (${x}) and a[${j + 1}] (${y}). Already in order.`,
              ...(asked && {
                ask: {
                  q: `The left one is ${x} and the right one is ${y}. What do you do with this pair?`,
                  choices: [
                    { text: 'Swap the two', why: needSwap ? `${x} is bigger than ${y}.` : `${x} is not bigger than ${y}.`, right: needSwap },
                    { text: 'Leave them and move on', why: needSwap ? 'They are the wrong way round.' : 'They are already in order.', right: !needSwap },
                    { text: 'Stop the whole sort here', why: 'You can only tell after a full walk with no swaps.' }
                  ]
                }
              }),
              vars: { n, end, j, swapped },
              pseudoLine: 4,
              cppLine: 9,
              active: [],
              compare: [j, j + 1],
              swapping: [],
              sorted: [...sorted],
              special: {}
            });

            if (needSwap) {
              const tmp = arr[j];
              arr[j] = arr[j + 1];
              arr[j + 1] = tmp;
              swapped = true;

              steps.push({
                items: snap(),
                say: `Swapped positions ${j} and ${j + 1}, and set swapped = true.`,
                vars: { n, end, j, swapped },
                pseudoLine: 5,
                cppLine: 10,
                active: [],
                compare: [],
                swapping: [j, j + 1],
                sorted: [...sorted],
                special: {}
              });
            }
          }

          if (!swapped) {
            exitedEarly = true;
            const allSorted = Array.from({ length: n }, (_, idx) => idx);
            steps.push({
              items: snap(),
              say: 'Nothing moved in this walk, so the whole list is sorted. Stop early.',
              vars: { n, end, swapped },
              pseudoLine: 8,
              cppLine: 15,
              active: [],
              compare: [],
              swapping: [],
              sorted: allSorted,
              special: {}
            });
            break;
          }

          sorted.push(end);
          const askNow = !askedPassEnd && end > 1;
          if (askNow) askedPassEnd = true;
          steps.push({
            items: snap(),
            say: `The walk is over. ${arr[end].val} is in its final place at position ${end}.`,
            ...(askNow && {
              ask: {
                q: 'This walk is over and at least one swap happened. What now?',
                choices: [
                  { text: 'Stop, the list must be sorted', why: 'A walk that swapped something does not prove that.' },
                  { text: 'Walk again, stopping one place earlier', why: 'The biggest item is placed, but the rest still needs checking.', right: true },
                  { text: 'Walk again over the whole list', why: `Position ${end} is already final, so there is no need to go that far.` }
                ]
              }
            }),
            vars: { n, end, swapped },
            pseudoLine: 7,
            cppLine: 14,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });
        }

        if (!exitedEarly) {
          const allSorted = Array.from({ length: n }, (_, idx) => idx);
          steps.push({
            items: snap(),
            say: 'All walks are done. The list is sorted.',
            vars: { n },
            pseudoLine: 1,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: allSorted,
            special: {}
          });
        }

        if (steps.length > 0) {
          steps[steps.length - 1].result = arr.map((it) => it.val);
        }

        return steps;
      }
    }
  ],
  slips: [
    'Letting $j$ reach $\\text{end}$ instead of $\\text{end} - 1$. Then $a[j + 1]$ reads past the part being sorted, or past the whole list.',
    'Setting swapped = false only once, before all the walks. After the first swap it stays true, so the early stop never happens.',
    'Using $\\ge$ instead of $>$. That swaps equal values for nothing and changes their original order.'
  ],
  quiz: [
    {
      q: 'You make just one full walk of bubble sort over $5, 1, 4, 2$. What do you have?',
      choices: [
        { text: '$1, 4, 2, 5$', why: 'The $5$ is carried all the way right, and the others are not yet sorted.', right: true },
        { text: '$1, 2, 4, 5$', why: 'That needs a second walk to fix $4$ and $2$.' },
        { text: '$1, 5, 4, 2$', why: 'That is after only the first swap.' }
      ]
    },
    {
      q: 'The list is $2, 2, 2$. What does early-exit bubble sort do?',
      choices: [
        { text: 'It makes one walk with no swaps and stops', why: 'Two comparisons, no swaps, so it breaks out.', right: true },
        { text: 'It swaps forever, as the items never differ', why: 'Equal items are never swapped.' },
        { text: 'It makes two walks', why: 'After a walk without swaps it stops.' }
      ]
    },
    {
      q: 'In $2, 3, 4, 5, 1$ only the $1$ is out of place. How many walks are needed to bring it to the front?',
      choices: [
        { text: '$2$', why: 'It still has two more steps to go after that.' },
        { text: '$4$', why: 'It moves one step left per walk and has four steps to travel.', right: true },
        { text: '$1$', why: 'One walk moves the $1$ just one step left.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$ worst, $O(n)$ best with early exit',
    timeExplain: 'With $n$ items in reverse order it makes $\\frac{n(n - 1)}{2}$ comparisons. With the early stop, a sorted list needs one walk of $n - 1$ comparisons. The plain version always makes them all.',
    space: '$O(1)$',
    spaceExplain: 'It sorts inside the same list, keeping only a few positions and one yes/no flag.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bubble-sort',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/bubble-sort-algorithm'
  }
};
