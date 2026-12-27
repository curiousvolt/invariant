// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'search-insert-position',
  topic: 'binary-search',
  title: 'Search insert position',
  summary: 'You get a sorted list of different numbers and a target. Return the position of the target, or the position where it would have to be put in to keep the list sorted.',
  defaultInput: { nums: [2, 5, 8, 12, 16, 23, 38], target: 14 },
  extraInputs: [{ nums: [4], target: 9 }, { nums: [4], target: 1 }, { nums: [1, 3], target: 3 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 4);
    const nums = [];
    let x = Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) nums.push((x += 1 + Math.floor(Math.random() * 6)));
    const target = Math.random() < 0.35 ? nums[Math.floor(Math.random() * n)] : Math.floor(Math.random() * (x + 4));
    return { nums, target };
  },
  expected({ nums, target }) {
    return nums.filter((x) => x < target).length;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int t) { int c = 0; for (int x : a) if (x < t) ++c; return c; };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 3, 5, 6}, 5}, {{1, 3, 5, 6}, 2}, {{1, 3, 5, 6}, 7}, {{1, 3, 5, 6}, 0}, {{4}, 4}, {{}, 3}};',
    '  for (auto& f : fixed) if (insertPosition(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<int> a;',
    '    int x = -20, n = rand() % 15;',
    '    for (int i = 0; i < n; ++i) a.push_back(x += 1 + rand() % 5);',
    '    int target = -25 + rand() % 80;',
    '    if (insertPosition(a, target) != ref(a, target)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A search that fails is not useless. If it is written well, the place where it gives up is exactly where the missing thing belongs.',
    uses: [
      { title: 'Keeping a list in order', detail: 'A list of high scores or a guest list stays sorted if every new entry is put straight into its right place.' },
      { title: 'Suggestions while you type', detail: 'The words that begin with your letters sit around the place where those letters would be inserted.' }
    ]
  },
  story: {
    title: 'What "not found" can still tell you',
    text: 'A plain search answers "missing" with $-1$ and throws away what it learned. But on the way it has compared the target with its future neighbours. When the search is over, everything left of `low` is smaller and everything right of `high` is larger. The gap between them is the answer.'
  },
  guessFirst: {
    question: 'The list is [10, 20, 30] and you want to put in $25$. Which position does it get, counting from $0$?',
    choices: ['Position $1$', 'Position $2$', 'Position $3$'],
    correctIndex: 1,
    explanation: 'Two numbers, $10$ and $20$, stay in front of it. So it lands on position $2$ and $30$ moves on.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'scan',
      name: 'Look from the left',
      wasteful: null,
      idea: 'Walk from the left and stop at the first number that is not smaller than the target. That is its place.',
      hasCallStack: false,
      pseudo: [
        'for i from 0 to length of nums - 1:',
        '  if nums[i] >= target:',
        '    return i',
        'return length of nums'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int insertPosition(const vector<int>& nums, int target) {',
        '    for (int i = 0; i < (int)nums.size(); i++) {',
        '        if (nums[i] >= target) {',
        '            return i;',
        '        }',
        '    }',
        '    return nums.size();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Read the list from the left. Which number tells you that you have reached the right place?',
          answer: 'The first one that is not smaller than the target. It is either the target itself or the number that must come after it.',
          choices: [
            { text: 'The first number that is not smaller than the target', why: 'Everything before it is smaller, so the target goes right here.', right: true },
            { text: 'The last number that is larger than the target', why: 'That is the end of the list, far too late.' },
            { text: 'The number closest to the target', why: 'The closest one may be smaller, and then the target goes after it.' }
          ],
          code: ['find the first number that is not smaller than target'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats while you walk?',
          answer: 'One comparison for each position, from left to right.',
          choices: [
            { text: 'Comparing one number with the target', why: 'Each number is looked at once.', right: true },
            { text: 'Moving the numbers one place on', why: 'You only have to name the position. Nothing is put in.' },
            { text: 'Sorting the list', why: 'It is sorted already.' }
          ],
          code: ['for each position i from the left:', '  compare nums[i] with target'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At position $i$ you find a number that is smaller than the target. What does it tell you?',
          answer: 'The target belongs somewhere to the right of it, so go on.',
          choices: [
            { text: 'The target belongs further right', why: 'A smaller number has to stay in front of it.', right: true },
            { text: 'The target belongs here', why: 'Then the target would stand before a smaller number.' },
            { text: 'The target is not in the list', why: 'It may still come later.' }
          ],
          code: ['for each position i from the left:', '  if nums[i] is not smaller than target, this is the place'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which things do you have to keep in mind while walking?',
          answer: 'Only the current position. The answer is that position itself.',
          choices: [
            { text: 'Only the position $i$', why: 'As soon as you may stop, $i$ is the answer.', right: true },
            { text: 'The largest number so far', why: 'The list is sorted, so that is always the one just before.' },
            { text: 'How many numbers are left', why: 'It does not help you to decide.' }
          ],
          code: ['for i from 0 to length of nums - 1:', '  if nums[i] is not smaller than target, return i'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'The target is $8$ and `nums[i]` is $8$ too. Stop or go on?',
          answer: 'Stop. The task asks for the position of the target if it is there.',
          choices: [
            { text: 'Stop and return $i$', why: 'That is why the test is `>=` and not `>`.', right: true },
            { text: 'Go on, only a larger number counts', why: 'Then you would return the place after the target.' },
            { text: 'Go on, there may be more copies', why: 'All numbers in this list are different.' }
          ],
          code: ['for i from 0 to length of nums - 1:', '  if nums[i] >= target:', '    return i'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The target is larger than every number. What do you return?',
          answer: 'The length of the list: the place just after the last number.',
          choices: [
            { text: 'The length of the list', why: 'The target becomes the new last number.', right: true },
            { text: 'The last position', why: 'Then the target would stand before a smaller number.' },
            { text: '$-1$', why: 'This task always has an answer, because a new number can always be put in.' }
          ],
          code: ['for i from 0 to length of nums - 1:', '  if nums[i] >= target:', '    return i', 'return length of nums'],
          added: [3]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        const push = (i, o) => steps.push({ items: items.map((it) => ({ ...it })), sorted: items.map((_, k) => k).filter((k) => k < i), pointers: i < nums.length ? { i } : {}, vars: { target, i }, ...o });
        push(0, { say: `Find the place of ${target}. Start at the left.`, pseudoLine: 0, cppLine: 4 });
        let asks = 0;
        for (let i = 0; i < nums.length; i++) {
          const stop = nums[i] >= target;
          if (asks < 3 && (stop || asks < 2)) {
            asks++;
            push(i, {
              say: `Position ${i} holds ${nums[i]}. The target is ${target}.`, compare: [i], pseudoLine: 1, cppLine: 5,
              ask: ask(`${nums[i]} is at position ${i} and the target is ${target}. What now?`,
                [`Return ${i}`, stop ? `${nums[i]} is the first number that is not smaller than ${target}.` : `${nums[i]} is smaller than ${target} and has to stay in front of it.`, stop],
                ['Go on to the right', stop ? `Every later number is larger still, so ${target} cannot go further right.` : `${target} belongs after the smaller ${nums[i]}.`, !stop],
                ['Go back to the left', 'All numbers on the left are smaller. Those places are ruled out.'])
            });
          }
          if (stop) {
            push(i, { say: nums[i] === target ? `${target} is here, at position ${i}.` : `${nums[i]} is larger than ${target}, so ${target} goes to position ${i}, right before it.`, pseudoLine: 2, cppLine: 6, found: [i], result: i });
            return steps;
          }
          push(i + 1, { say: `${nums[i]} is smaller than ${target}. Go on.`, pseudoLine: 1, cppLine: 5, active: [i] });
        }
        push(nums.length, { say: `Every number is smaller than ${target}. It goes to the end, position ${nums.length}.`, pseudoLine: 3, cppLine: 9, result: nums.length });
        return steps;
      }
    },
    {
      id: 'halve',
      name: 'Binary search',
      wasteful: 'The list is sorted, yet the numbers are ruled out one at a time instead of half of them at once.',
      idea: 'Search for the target by halving. If it is not there, the two ends cross, and `low` stands on the place where the target belongs.',
      hasCallStack: false,
      pseudo: [
        'low = 0',
        'high = length of nums - 1',
        'while low <= high:',
        '  mid = low + (high - low) / 2',
        '  if nums[mid] == target:',
        '    return mid',
        '  if nums[mid] < target:',
        '    low = mid + 1',
        '  else:',
        '    high = mid - 1',
        'return low'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int insertPosition(const vector<int>& nums, int target) {',
        '    int low = 0;',
        '    int high = (int)nums.size() - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] == target) {',
        '            return mid;',
        '        }',
        '        if (nums[mid] < target) {',
        '            low = mid + 1;',
        '        } else {',
        '            high = mid - 1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You look at the middle number and it is too small. What have you learned about the first half?',
          answer: 'All of it is too small as well. The target belongs to the right of the middle.',
          choices: [
            { text: 'The whole first half is too small', why: 'The list is sorted, so nothing before the middle is larger than it.', right: true },
            { text: 'Only the middle number is too small', why: 'Everything before it is smaller still.' },
            { text: 'The target is not in the list', why: 'You have not looked at the second half.' }
          ],
          code: ['look at the middle number and drop the half where the target cannot belong'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats, and when is it over?',
          answer: 'Look at the middle of what is left. It is over when nothing is left.',
          choices: [
            { text: 'Halving, until no position is left', why: 'Only then have you looked at both future neighbours of the target.', right: true },
            { text: 'Halving, until one position is left', why: 'That last number still has to be compared.' },
            { text: 'Halving, exactly three times', why: 'The number of rounds depends on the length of the list.' }
          ],
          code: ['while positions are left:', '  look at the middle one', '  drop the half that is ruled out'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the three possible results of one look?',
          answer: 'The middle is the target, or too small, or too large.',
          choices: [
            { text: 'Equal, too small, too large', why: 'Equal ends the search, and the other two drop a half.', right: true },
            { text: 'Found or not found', why: '"Not found" does not tell you which way to go.' },
            { text: 'Too small or too large', why: 'Then you would walk past the target when you hit it.' }
          ],
          code: ['while positions are left:', '  mid = low + (high - low) / 2', '  if it is the target, stop there', '  if it is too small, keep the right half', '  else keep the left half'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: '`low` and `high` are the ends of what is left. What is certain about the numbers before `low`?',
          answer: 'They are all smaller than the target, because `low` only jumps over numbers that were too small.',
          choices: [
            { text: 'They are all smaller than the target', why: '`low` moves only when the middle was too small.', right: true },
            { text: 'They are all larger than the target', why: 'That is true for the numbers after `high`.' },
            { text: 'They have not been looked at yet', why: 'They are ruled out for good.' }
          ],
          code: ['low = 0', 'high = length of nums - 1', 'while low <= high:', '  mid = low + (high - low) / 2', '  if it is the target, stop there', '  if it is too small, low = mid + 1', '  else high = mid - 1'],
          added: [0, 1, 2, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Only one number is left, so `low`, `mid` and `high` are all $4$. It is larger than the target. What happens to `low` and `high`?',
          answer: '`high` becomes $3$ and `low` stays at $4$. They have crossed, and $4$ is where the target goes.',
          choices: [
            { text: '`low` stays $4$ and `high` becomes $3$', why: 'The target goes right before the larger number, on position $4$.', right: true },
            { text: '`low` becomes $5$ and `high` stays $4$', why: 'That happens when the number is too small.' },
            { text: 'Both stay at $4$', why: 'Then the loop would never end.' }
          ],
          code: ['low = 0', 'high = length of nums - 1', 'while low <= high:', '  mid = low + (high - low) / 2', '  if nums[mid] == target:', '    return mid', '  if nums[mid] < target:', '    low = mid + 1', '  else:', '    high = mid - 1'],
          added: [4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The target is missing. Why do you return `low` and not `high`?',
          answer: 'All numbers before `low` are smaller, and the number at `low` is larger. So `low` is the place. `high` is one too far left.',
          choices: [
            { text: 'The numbers before `low` are smaller, the one at `low` is larger', why: 'That is exactly the place where the target keeps the order.', right: true },
            { text: 'They are the same when the loop ends', why: 'They have crossed, so `high` is `low - 1`.' },
            { text: '`low` is always the smaller of the two', why: 'At the end it is the larger one.' }
          ],
          code: ['low = 0', 'high = length of nums - 1', 'while low <= high:', '  mid = low + (high - low) / 2', '  if nums[mid] == target:', '    return mid', '  if nums[mid] < target:', '    low = mid + 1', '  else:', '    high = mid - 1', 'return low'],
          added: [10]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let low = 0;
        let high = nums.length - 1;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          sorted: items.map((_, i) => i).filter((i) => i < low || i > high),
          ...(low <= high ? { range: [low, high], pointers: low === high ? { 'low, high': low } : { low, high } } : {}),
          vars: { target, low, high }, ...o
        });
        push({ say: `Find ${target}, or the place where it belongs. All ${nums.length} positions are possible.`, pseudoLine: [0, 1], cppLine: [4, 5] });
        let asks = 0;
        while (low <= high) {
          const mid = low + Math.floor((high - low) / 2);
          const v = nums[mid];
          if (asks < 3) {
            asks++;
            push({
              say: `The middle of what is left is position ${mid}. It holds ${v}.`, pseudoLine: 3, cppLine: 7, compare: [mid], special: { [mid]: 'mid' },
              ask: ask(`The middle number is ${v} and the target is ${target}. What do you do?`,
                ['Keep the right half', v < target ? `${v} and everything before it is too small.` : `Everything there is larger than ${v}.`, v < target],
                ['Keep the left half', v > target ? `${v} and everything after it is too large.` : `Everything there is smaller than ${v}.`, v > target],
                [`Return ${mid}`, v === target ? 'This is the target.' : `${v} is not the target, and its place is not known yet.`, v === target])
            });
          }
          if (v === target) {
            push({ say: `${v} is the target. It is at position ${mid}.`, pseudoLine: [4, 5], cppLine: [8, 9], found: [mid], result: mid });
            return steps;
          }
          if (v < target) {
            low = mid + 1;
            push({ say: `${v} is too small. Drop it and everything before it: low becomes ${low}.`, pseudoLine: [6, 7], cppLine: [11, 12], active: [mid] });
          } else {
            high = mid - 1;
            push({ say: `${v} is too large. Drop it and everything after it: high becomes ${high}.`, pseudoLine: [8, 9], cppLine: [13, 14], active: [mid] });
          }
        }
        push({ say: `low and high have crossed. ${low ? `${nums[low - 1]} is smaller than ${target}` : `Nothing is smaller than ${target}`}${low < nums.length ? ` and ${nums[low]} is larger` : ''}, so its place is ${low}.`, pseudoLine: 10, cppLine: 17, active: low < nums.length ? [low] : [], result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Returning $-1$ or `high` when the target is missing. The place is `low`.',
    'Stopping the loop at `low < high`. Then the last number is never compared.',
    'Forgetting that the answer can be the length of the list, one past the last position.'
  ],
  quiz: [
    {
      q: 'The list is [3, 6, 9]. Where does $1$ go?',
      choices: [
        { text: 'Position $0$', why: 'Every number is larger than 1, so nothing stays in front of it.', right: true },
        { text: 'Position $1$', why: 'That would put it after the 3.' },
        { text: 'Position $-1$', why: 'There is no such position. The first one is 0.' }
      ]
    },
    {
      q: 'The list is [3, 6, 9] and the target is $6$. What do you return?',
      choices: [
        { text: '$1$', why: '6 is already there, at position 1.', right: true },
        { text: '$2$', why: 'That is the place after the 6.' },
        { text: '$6$', why: 'That is the number, not its position.' }
      ]
    },
    {
      q: 'The search has ended with `low = 5`. How many numbers are smaller than the target?',
      choices: [
        { text: '$5$', why: 'They are at the positions 0 to 4.', right: true },
        { text: '$4$', why: 'Position 0 counts too.' },
        { text: 'That cannot be known', why: 'Everything before low is smaller, and low is 5.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each look at a middle number drops half of what is left. Walking from the left takes up to $n$ looks.',
    space: '$O(1)$',
    spaceExplain: 'Three positions, however long the list is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/search-insert-position',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/search-insert-position'
  }
};
