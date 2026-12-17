import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'majority-element-ii',
  topic: 'arrays',
  title: 'Majority Element-II',
  summary: 'Find every value that appears more than $\\lfloor n / 3 \\rfloor$ times in a list of $n$ items (a third of $n$, rounded down), and return them from small to large.',
  defaultNumbers: [1, 2, 1, 1, 3, 2, 2],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    const r = Math.random();
    if (r < 0.25) {
      return Array.from({ length: n }, (_, i) => (i % 4) + 1);
    }
    const vals = [];
    const a = Math.floor(Math.random() * 9) - 2;
    let b = a + 1 + Math.floor(Math.random() * 4);
    const need = Math.floor(n / 3) + 1;
    if (r < 0.6) {
      for (let i = 0; i < need; i++) vals.push(a);
      while (vals.length < n) vals.push(b + Math.floor(Math.random() * 5));
    } else {
      for (let i = 0; i < need; i++) vals.push(a);
      for (let i = 0; i < need && vals.length < n; i++) vals.push(b);
      while (vals.length < n) vals.push(b + 2 + Math.floor(Math.random() * 3));
    }
    for (let i = vals.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [vals[i], vals[j]] = [vals[j], vals[i]];
    }
    return vals;
  },
  expected(input) {
    const counts = new Map();
    for (const x of input) counts.set(x, (counts.get(x) || 0) + 1);
    const limit = Math.floor(input.length / 3);
    const res = [];
    for (const [val, cnt] of counts.entries()) {
      if (cnt > limit) res.push(val);
    }
    return res.sort((a, b) => a - b);
  },
  art: {
    // Shows: a bar split into three thirds, illustrating that at most two distinct groups can each exceed 1/3
    why:
      box(18, 28, 72, 26, 'sage') +
      box(94, 28, 72, 26, 'blue') +
      box(170, 28, 32, 26, 'sand') +
      label(54, 45, '> 1/3') +
      label(130, 45, '> 1/3') +
      label(186, 45, 'rest') +
      L('M18 68H202', 'stroke-dasharray="3 3"') +
      dot(90, 68, 'sage', 3.5) +
      dot(166, 68, 'blue', 3.5) +
      label(110, 92, 'at most 2 winners') +
      label(110, 114, '3 winners would need > n items'),
    // Shows: three distinct tiles (A, B, C) colliding and cancelling one vote each
    story:
      box(22, 22, 44, 26, 'sage') +
      box(88, 22, 44, 26, 'blue') +
      box(154, 22, 44, 26, 'clay') +
      label(44, 39, 'A') +
      label(110, 39, 'B') +
      label(176, 39, 'C') +
      L('M44 48C44 74 110 74 110 84M110 48V84M176 48C176 74 110 74 110 84') +
      dot(110, 84, 'clay', 4.5) +
      label(110, 108, '3 distinct values cancel out'),
    // Shows: two surviving candidate boxes after pass 1 with a question mark asking if they must be valid
    guess:
      box(34, 28, 60, 34, 'sage') +
      box(126, 28, 60, 34, 'blue') +
      label(64, 49, 'cand1') +
      label(156, 49, 'cand2') +
      L('M64 62V86M156 62V86', 'stroke-dasharray="3 3"') +
      dot(64, 86, 'clay', 4) +
      dot(156, 86, 'clay', 4) +
      label(110, 108, 'guaranteed > n/3?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    '#include <unordered_map>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    unordered_map<int, int> freq;',
    '    for (int x : a) ++freq[x];',
    '    int limit = static_cast<int>(a.size()) / 3;',
    '    vector<int> out;',
    '    for (const auto& [k, v] : freq) {',
    '      if (v > limit) out.push_back(k);',
    '    }',
    '    sort(out.begin(), out.end());',
    '    return out;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {5},',
    '    {5, 6},',
    '    {1, 2, 3},',
    '    {1, 2, 1, 1, 3, 2, 2},',
    '    {2, 2, 2, 2},',
    '    {-1, -1, -1, 0, 0, 0, 5},',
    '    {1, 2, 3, 4, 5, 6}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (majorityElementTwo(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 30;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 7 - 3;',
    '    if (majorityElementTwo(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You can spot the very common items in a long list while remembering only two of them at a time.',
    uses: [
      {
        title: 'Heavy users of a network',
        detail: 'A program watching traffic can find the senders behind a large share of it without keeping a count for every sender.'
      },
      {
        title: 'Popular items',
        detail: 'Finding the words or searches that make up more than a third of everything typed.'
      }
    ]
  },
  story: {
    title: 'Why only two can win',
    text: 'To appear more than $\\lfloor n / 3 \\rfloor$ times, a value needs at least $\\lfloor n / 3 \\rfloor + 1$ copies. Three such values would need more than $n$ places, which is impossible. So there are at most two winners, and two slots are enough to hold them.'
  },
  guessFirst: {
    question: 'Voters name their favourite one by one. Whenever you hold two candidates and a third name comes up, you cross off one vote from each. At the end, a candidate still has a vote left. Has that candidate won more than a third?',
    choices: [
      [
        'Yes, only real winners can survive',
        'A name called late can survive without being common.'
      ],
      'Not necessarily, so count their votes again',
      [
        'Yes, but only the first of the two',
        'Neither slot comes with a guarantee.'
      ]
    ],
    correctIndex: 1,
    explanation: 'A real winner always survives the crossing off, but a survivor need not be a winner. In `[1, 2, 3, 4]` the values $1$, $2$ and $3$ cancel, and $4$ survives with a single copy.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'hash-map',
      name: 'Count every value',
      wasteful: null,
      idea: 'Count how often each value appears, using a table from value to count. Then keep the values whose count is more than $\\lfloor n / 3 \\rfloor$.',
      hasCallStack: false,
      pseudo: [
        'freq = empty map',
        'for each x in nums:',
        '  freq[x] = freq[x] + 1',
        'ans = []',
        'for each (val, count) in freq:',
        '  if count > floor(n / 3):',
        '    append val to ans',
        'sort ans and return ans'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> majorityElementTwo(const vector<int>& nums) {',
        '    unordered_map<int, int> freq;',
        '    for (int x : nums) {',
        '        ++freq[x];',
        '    }',
        '    int limit = static_cast<int>(nums.size()) / 3;',
        '    vector<int> ans;',
        '    for (const auto& [val, count] : freq) {',
        '        if (count > limit) {',
        '            ans.push_back(val);',
        '        }',
        '    }',
        '    sort(ans.begin(), ans.end());',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have a box of ballot papers and must list every name on more than a third of them. What is the plain way?',
          answer: 'Tally every name, then read off the names with enough marks.',
          choices: [
            { text: 'Sort the papers by when they were cast', why: 'The time does not group equal names.' },
            { text: 'Tally every name, then check each tally', why: 'Every paper is counted once.', right: true },
            { text: 'Pick the name you drew first', why: 'One draw tells you nothing about how common a name is.' }
          ],
          code: [
            'count every value in a table, then return those with count > floor(n / 3)'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (count loop & filter loop)',
          question: 'What are the two jobs, each done in its own loop?',
          answer: 'One loop over the list to fill the table `freq`, then one loop over the table to pick winners.',
          choices: [
            { text: 'Fill the table, then read through it', why: 'The counts are only final after the whole list has been read.', right: true },
            { text: 'Judge each value the moment it is read', why: 'Its count may still grow later.' },
            { text: 'For each value, scan the whole list again', why: 'That reads the list once per item.' }
          ],
          code: [
            'for each x in nums:',
            '  increment count of x',
            'for each (val, count) in freq:',
            '  collect val if count > floor(n / 3)'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The next item is `x`. What happens in the first loop?',
          answer: '`freq[x]` goes up by $1$.',
          choices: [
            { text: '`freq[x]` goes up by one', why: 'One more copy of `x` has been seen.', right: true },
            { text: '`freq[x]` is set to `x`', why: 'The table holds how many, not which.' },
            { text: '`x` is added to the answer', why: 'You do not know yet whether it is common enough.' }
          ],
          code: [
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            'for each (val, count) in freq:',
            '  if count > floor(n / 3):',
            '    append val to ans'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need to set up?',
          answer: 'An empty table `freq` and an empty answer list `ans`.',
          choices: [
            { text: 'A table for counts and a list for winners', why: 'One is filled first, then the other.', right: true },
            { text: 'Two counters', why: 'There can be many different values to count.' },
            { text: 'Only the answer list', why: 'Without counts you cannot decide anything.' }
          ],
          code: [
            'freq = empty map',
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            'ans = []',
            'for each (val, count) in freq:',
            '  if count > floor(n / 3):',
            '    append val to ans'
          ],
          added: [0, 3]
        },
        {
          label: '5. The decision (strict threshold)',
          question: '$n$ is $6$, so a third is $2$. A value appears exactly twice. Does it go in?',
          answer: 'No. It must appear more than twice.',
          choices: [
            { text: 'Yes, if it is the most common value', why: 'Being the most common is not the rule.' },
            { text: 'No, it needs at least three copies', why: 'The test is `count > floor(n / 3)`.', right: true },
            { text: 'Yes, because it is exactly a third', why: 'The task says more than a third.' }
          ],
          code: [
            'freq = empty map',
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            'ans = []',
            'for each (val, count) in freq:',
            '  if count > floor(n / 3):',
            '    append val to ans'
          ],
          added: [5]
        },
        {
          label: '6. The edges (empty array & deterministic order)',
          question: 'No value is common enough. What is returned?',
          answer: 'An empty list. When there are winners, sort them so they come out from small to large.',
          choices: [
            { text: 'An empty list', why: 'Nothing passed the test.', right: true },
            { text: 'The most common value', why: 'A value that misses the bar is not an answer.' },
            { text: '$-1$', why: 'The task returns a list of values, and $-1$ could be a real value.' }
          ],
          code: [
            'freq = empty map',
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            'ans = []',
            'for each (val, count) in freq:',
            '  if count > floor(n / 3):',
            '    append val to ans',
            'sort ans and return ans'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const limit = Math.floor(n / 3);
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const freq = new Map();

        const mapTray = (highlightKey = null) => {
          const items = [];
          const active = [];
          for (const [k, v] of freq.entries()) {
            if (k === highlightKey) active.push(items.length);
            items.push({ id: `m-${k}`, val: `${k}:${v}` });
          }
          return { label: 'freq', items, active };
        };

        steps.push({
          items: snap(),
          trays: [mapTray()],
          say: `Start with an empty table of counts. A winner needs more than ${limit} copies.`,
          vars: { n, limit },
          pseudoLine: 0,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          freq.set(x, (freq.get(x) || 0) + 1);
          steps.push({
            items: snap(),
            trays: [mapTray(x)],
            say: `Read ${x}. Its count is now ${freq.get(x)}.`,
            vars: { i, x, count: freq.get(x), limit },
            pseudoLine: 2,
            cppLine: 8,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        const ans = [];
        let asked = 0;
        for (const [val, cnt] of freq.entries()) {
          const ok = cnt > limit;
          const before = ans.map((v) => ({ id: `a-${v}`, val: v }));
          const look = asked < 3 ? (asked++, {
            say: `Look at the value ${val}. Its count is ${cnt}, and a winner needs more than ${limit}.`,
            ask: {
              q: `The value ${val} appears ${cnt} ${cnt === 1 ? 'time' : 'times'}. A winner needs more than ${limit}. What do you do?`,
              choices: [
                { text: `Skip ${val}`, why: ok ? `${cnt} is more than ${limit}.` : `${cnt} is not more than ${limit}.`, right: !ok },
                { text: `Add ${val} to the answer`, why: ok ? `${cnt} is more than ${limit}.` : `${cnt} is not more than ${limit}.`, right: ok },
                { text: `Wait until you know which count is highest`, why: 'Each value is judged on its own, against the same bar.' }
              ]
            },
            trays: [mapTray(val), { label: 'ans', items: before, active: [] }],
            pseudoLine: 4,
            cppLine: 12
          }) : null;
          if (ok) ans.push(val);
          steps.push({
            items: snap(),
            trays: [
              mapTray(val),
              { label: 'ans', items: ans.map((v) => ({ id: `a-${v}`, val: v })), active: ok ? [ans.length - 1] : [] }
            ],
            say: ok
              ? `${val} appears ${cnt} ${cnt === 1 ? 'time' : 'times'}, more than ${limit}. Add it.`
              : `${val} appears ${cnt} ${cnt === 1 ? 'time' : 'times'}, not more than ${limit}. Skip it.`,
            vars: { val, cnt, limit },
            pseudoLine: ok ? [5, 6] : 5,
            cppLine: ok ? [13, 14] : 13,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
          if (look) Object.assign(steps[steps.length - 1], look);
        }

        ans.sort((a, b) => a - b);
        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (ans.includes(arr[i].val)) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          trays: [
            mapTray(),
            { label: 'ans', items: ans.map((v) => ({ id: `a-${v}`, val: v })), active: [] }
          ],
          say: ans.length
            ? `Done. Values appearing more than ${limit} times: [${ans.join(', ')}].`
            : `No value appears more than ${limit} times. Return [].`,
          vars: { limit },
          pseudoLine: 7,
          cppLine: [17, 18],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: ans
        });

        return steps;
      }
    },
    {
      id: 'voting',
      name: 'Two-slot cancelling',
      wasteful: 'The table needs one entry for every different value, though at most two values can win.',
      idea: 'Keep two slots, each with a value and a count. A third different value takes one vote from both. Afterwards, count the surviving values again to see whether they really pass.',
      hasCallStack: false,
      pseudo: [
        'cand1 = 0, cnt1 = 0, cand2 = 0, cnt2 = 0',
        'for each x in nums:',
        '  if cnt1 > 0 and x == cand1: cnt1 = cnt1 + 1',
        '  else if cnt2 > 0 and x == cand2: cnt2 = cnt2 + 1',
        '  else if cnt1 == 0: cand1 = x, cnt1 = 1',
        '  else if cnt2 == 0: cand2 = x, cnt2 = 1',
        '  else: cnt1 = cnt1 - 1, cnt2 = cnt2 - 1',
        'v1 = 0, v2 = 0',
        'for each x in nums:',
        '  if cnt1 > 0 and x == cand1: v1 = v1 + 1',
        '  else if cnt2 > 0 and x == cand2: v2 = v2 + 1',
        'ans = []',
        'if v1 > floor(n / 3): append cand1 to ans',
        'if v2 > floor(n / 3): append cand2 to ans',
        'sort ans and return ans'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> majorityElementTwo(const vector<int>& nums) {',
        '    int cand1 = 0, cnt1 = 0, cand2 = 0, cnt2 = 0;',
        '    for (int x : nums) {',
        '        if (cnt1 > 0 && x == cand1) {',
        '            ++cnt1;',
        '        } else if (cnt2 > 0 && x == cand2) {',
        '            ++cnt2;',
        '        } else if (cnt1 == 0) {',
        '            cand1 = x; cnt1 = 1;',
        '        } else if (cnt2 == 0) {',
        '            cand2 = x; cnt2 = 1;',
        '        } else {',
        '            --cnt1; --cnt2;',
        '        }',
        '    }',
        '    int v1 = 0, v2 = 0;',
        '    for (int x : nums) {',
        '        if (cnt1 > 0 && x == cand1) ++v1;',
        '        else if (cnt2 > 0 && x == cand2) ++v2;',
        '    }',
        '    int limit = static_cast<int>(nums.size()) / 3;',
        '    vector<int> ans;',
        '    if (v1 > limit) ans.push_back(cand1);',
        '    if (v2 > limit) ans.push_back(cand2);',
        '    sort(ans.begin(), ans.end());',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'At most two values can win. How could you throw out the others while remembering only two names?',
          answer: 'Hold two names. When a third, different one comes up, cross off one of each. Then recount the survivors.',
          choices: [
            { text: 'Cross off three different names at a time', why: 'A real winner has too many copies to be wiped out.', right: true },
            { text: 'Keep the first two names you see', why: 'The winners may appear later in the list.' },
            { text: 'Keep the last two names you see', why: 'A common value can easily be missing from the end.' }
          ],
          code: [
            'cancel triples of 3 distinct values with 2 slots, then verify the survivors'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (cancel pass & verify pass)',
          question: 'Why are two walks over the list needed?',
          answer: 'The first walk finds who could win. The second counts whether they really do.',
          choices: [
            { text: 'The second walk catches values the first one missed', why: 'The first walk never misses a real winner.' },
            { text: 'Survivors still have to be proven', why: 'The counts left in the slots are not real totals.', right: true },
            { text: 'One walk per slot', why: 'Each walk handles both slots together.' }
          ],
          code: [
            'for each x in nums:',
            '  match a slot, claim an empty slot, or cancel one vote from both slots',
            'for each x in nums:',
            '  recount surviving cand1 and cand2'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A new item matches neither slot, and both slots are busy. What happens?',
          answer: 'Both counts drop by one. A match adds to its slot, and an empty slot takes a new value.',
          choices: [
            { text: 'Both counts drop by one', why: 'Three different values cancel together.', right: true },
            { text: 'It replaces the slot with the smaller count', why: 'A value is only replaced once its count has reached $0$.' },
            { text: 'It is ignored', why: 'Ignoring it would let weak candidates keep their votes.' }
          ],
          code: [
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: cnt1 = cnt1 + 1',
            '  else if cnt2 > 0 and x == cand2: cnt2 = cnt2 + 1',
            '  else if cnt1 == 0: cand1 = x, cnt1 = 1',
            '  else if cnt2 == 0: cand2 = x, cnt2 = 1',
            '  else: cnt1 = cnt1 - 1, cnt2 = cnt2 - 1',
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: v1 = v1 + 1',
            '  else if cnt2 > 0 and x == cand2: v2 = v2 + 1'
          ],
          added: [1, 2, 3, 4, 5, 7, 8]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep during the two walks?',
          answer: 'Two values with their counts, all starting at $0$, and later two real totals `v1` and `v2`.',
          choices: [
            { text: 'Two values, their counts, then two totals', why: 'Nothing grows with the length of the list.', right: true },
            { text: 'A count for every value seen', why: 'That is the memory you are trying to avoid.' },
            { text: 'Only the two values', why: 'Without counts you cannot tell when a slot is free.' }
          ],
          code: [
            'cand1 = 0, cnt1 = 0, cand2 = 0, cnt2 = 0',
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: cnt1 = cnt1 + 1',
            '  else if cnt2 > 0 and x == cand2: cnt2 = cnt2 + 1',
            '  else if cnt1 == 0: cand1 = x, cnt1 = 1',
            '  else if cnt2 == 0: cand2 = x, cnt2 = 1',
            '  else: cnt1 = cnt1 - 1, cnt2 = cnt2 - 1',
            'v1 = 0, v2 = 0',
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: v1 = v1 + 1',
            '  else if cnt2 > 0 and x == cand2: v2 = v2 + 1'
          ],
          added: [0, 7]
        },
        {
          label: '5. The decision (match before claiming empty slot)',
          question: 'Slot 1 is empty, and the new item equals the value in slot 2. What should happen?',
          answer: 'It must add to slot 2. So the match tests come before the empty-slot tests.',
          choices: [
            { text: 'Both counts drop', why: 'It matches a candidate, so it is a vote for it.' },
            { text: 'Slot 2 gets one more vote', why: 'Each value may only live in one slot.', right: true },
            { text: 'It takes the empty slot 1', why: 'The same value would then sit in both slots.' }
          ],
          code: [
            'cand1 = 0, cnt1 = 0, cand2 = 0, cnt2 = 0',
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: cnt1 = cnt1 + 1',
            '  else if cnt2 > 0 and x == cand2: cnt2 = cnt2 + 1',
            '  else if cnt1 == 0: cand1 = x, cnt1 = 1',
            '  else if cnt2 == 0: cand2 = x, cnt2 = 1',
            '  else: cnt1 = cnt1 - 1, cnt2 = cnt2 - 1',
            'v1 = 0, v2 = 0',
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: v1 = v1 + 1',
            '  else if cnt2 > 0 and x == cand2: v2 = v2 + 1'
          ],
          added: [2, 3, 4, 5]
        },
        {
          label: '6. The edges (zero or one survivor, empty array)',
          question: 'After the first walk, slot 2 is empty. What must the recount be careful about?',
          answer: 'Only count for slots whose count is above $0$, and add a value only if its real total passes $\\lfloor n / 3 \\rfloor$.',
          choices: [
            { text: 'Skip the empty slot, test the other', why: 'Then only real candidates are judged.', right: true },
            { text: 'Count its old value anyway and add it', why: 'An empty slot is not a candidate.' },
            { text: 'Stop, because no value can win', why: 'The other slot may still hold a winner.' }
          ],
          code: [
            'cand1 = 0, cnt1 = 0, cand2 = 0, cnt2 = 0',
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: cnt1 = cnt1 + 1',
            '  else if cnt2 > 0 and x == cand2: cnt2 = cnt2 + 1',
            '  else if cnt1 == 0: cand1 = x, cnt1 = 1',
            '  else if cnt2 == 0: cand2 = x, cnt2 = 1',
            '  else: cnt1 = cnt1 - 1, cnt2 = cnt2 - 1',
            'v1 = 0, v2 = 0',
            'for each x in nums:',
            '  if cnt1 > 0 and x == cand1: v1 = v1 + 1',
            '  else if cnt2 > 0 and x == cand2: v2 = v2 + 1',
            'ans = []',
            'if v1 > floor(n / 3): append cand1 to ans',
            'if v2 > floor(n / 3): append cand2 to ans',
            'sort ans and return ans'
          ],
          added: [11, 12, 13, 14]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const limit = Math.floor(n / 3);
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let cand1 = 0;
        let cnt1 = 0;
        let cand2 = 0;
        let cnt2 = 0;

        const slotTray = (activeSlots = []) => ({
          label: 'slots',
          items: [
            { id: 'slot-1', val: cnt1 > 0 ? `${cand1} (x${cnt1})` : 'empty' },
            { id: 'slot-2', val: cnt2 > 0 ? `${cand2} (x${cnt2})` : 'empty' }
          ],
          active: activeSlots
        });

        steps.push({
          items: snap(),
          trays: [slotTray()],
          say: `First walk: find up to two candidates. A winner will need more than ${limit} copies.`,
          vars: { n, limit, cnt1: 0, cnt2: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        const done = new Set();
        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const kind = (cnt1 > 0 && x === cand1) || (cnt2 > 0 && x === cand2) ? 'match' : cnt1 === 0 || cnt2 === 0 ? 'claim' : 'cancel';
          if (i > 0 && done.size < 3 && !done.has(kind)) {
            done.add(kind);
            steps.push({
              items: snap(),
              trays: [slotTray()],
              say: `The next item is ${x}. Look at the two slots.`,
              ask: {
                q: `The next item is ${x}. What should the slots do?`,
                choices: [
                  { text: 'Take one vote from both slots', why: kind === 'cancel' ? `${x} is a third, different value.` : kind === 'match' ? `${x} already has a slot.` : 'A slot is still empty.', right: kind === 'cancel' },
                  { text: `Give a vote to the slot holding ${x}`, why: kind === 'match' ? `${x} is already a candidate.` : `Neither slot holds ${x}.`, right: kind === 'match' },
                  { text: `Put ${x} in an empty slot`, why: kind === 'claim' ? `${x} has no slot yet and one is free.` : kind === 'match' ? `${x} already has a slot.` : 'Both slots are taken.', right: kind === 'claim' }
                ]
              },
              vars: { i, cnt1, cnt2 },
              pseudoLine: 1,
              cppLine: 6,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i }
            });
          }
          let msg = '';
          let pLine = 1;
          let cLine = 6;
          let activeSlots = [];

          if (cnt1 > 0 && x === cand1) {
            cnt1++;
            msg = `${x} matches slot 1, so its count becomes ${cnt1}.`;
            pLine = 2;
            cLine = [7, 8];
            activeSlots = [0];
          } else if (cnt2 > 0 && x === cand2) {
            cnt2++;
            msg = `${x} matches slot 2, so its count becomes ${cnt2}.`;
            pLine = 3;
            cLine = [9, 10];
            activeSlots = [1];
          } else if (cnt1 === 0) {
            cand1 = x;
            cnt1 = 1;
            msg = `Slot 1 is empty, so ${x} takes it with 1 vote.`;
            pLine = 4;
            cLine = [11, 12];
            activeSlots = [0];
          } else if (cnt2 === 0) {
            cand2 = x;
            cnt2 = 1;
            msg = `Slot 2 is empty, so ${x} takes it with 1 vote.`;
            pLine = 5;
            cLine = [13, 14];
            activeSlots = [1];
          } else {
            cnt1--;
            cnt2--;
            msg = `${x} differs from both ${cand1} and ${cand2}, so each loses one vote.`;
            pLine = 6;
            cLine = [15, 16];
            activeSlots = [0, 1];
          }

          steps.push({
            items: snap(),
            trays: [slotTray(activeSlots)],
            say: msg,
            vars: {
              i,
              cand1: cnt1 > 0 ? cand1 : '-',
              cnt1,
              cand2: cnt2 > 0 ? cand2 : '-',
              cnt2
            },
            pseudoLine: pLine,
            cppLine: cLine,
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        let v1 = 0;
        let v2 = 0;
        steps.push({
          items: snap(),
          trays: [slotTray()],
          say: 'The first walk is over. The slots show what is left.',
          ask: {
            q: 'The first walk is over. What should happen with the values still in the slots?',
            choices: [
              { text: 'Return them as the answer', why: 'A value can survive without being common.' },
              { text: 'Count each of them again in the list', why: 'Only the real totals show whether they pass the bar.', right: true },
              { text: 'Return the one with more votes left', why: 'Votes left in a slot are not real totals, and there can be two winners.' }
            ]
          },
          vars: { limit, v1: 0, v2: 0 },
          pseudoLine: 7,
          cppLine: 19,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          let hit = false;
          if (cnt1 > 0 && x === cand1) {
            v1++;
            hit = true;
          } else if (cnt2 > 0 && x === cand2) {
            v2++;
            hit = true;
          }
          if (hit) {
            steps.push({
              items: snap(),
              trays: [slotTray()],
              say: `Recount: ${x} is a candidate. Totals so far: v1 = ${v1}, v2 = ${v2}.`,
              vars: { i, v1, v2, limit },
              pseudoLine: cnt1 > 0 && x === cand1 ? 9 : 10,
              cppLine: cnt1 > 0 && x === cand1 ? 21 : 22,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i }
            });
          }
        }

        const ans = [];
        if (v1 > limit) ans.push(cand1);
        if (v2 > limit) ans.push(cand2);
        ans.sort((a, b) => a - b);

        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (ans.includes(arr[i].val)) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          trays: [
            slotTray(),
            { label: 'ans', items: ans.map((v) => ({ id: `a-${v}`, val: v })), active: [] }
          ],
          say: ans.length
            ? `Values that really appear more than ${limit} times: [${ans.join(', ')}].`
            : `Nothing left appears more than ${limit} times. Return [].`,
          vars: { v1, v2, limit },
          pseudoLine: 14,
          cppLine: [28, 29],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Testing for an empty slot before testing `x == cand2`, which can put the same value in both slots.',
    'Skipping the second count and trusting every survivor.',
    'Using `>=` instead of `>`, which accepts a value that appears exactly $\\lfloor n / 3 \\rfloor$ times.'
  ],
  quiz: [
    {
      q: 'What is the answer for `[1, 1, 2, 2]`?',
      choices: [
        { text: '`[1, 2]`', why: 'A third of $4$, rounded down, is $1$, and both appear twice.', right: true },
        { text: 'An empty list, as neither is over half', why: 'The bar is a third, not a half.' },
        { text: '`[1]`', why: '$2$ appears just as often as $1$.' }
      ]
    },
    {
      q: 'What is the answer for `[1, 2, 3]`?',
      choices: [
        { text: '`[1, 2]`', why: 'None of the values appears often enough.' },
        { text: 'An empty list', why: 'The bar is more than $1$ copy.', right: true },
        { text: '`[1, 2, 3]`', why: 'Each appears once, and once is not more than $1$.' }
      ]
    },
    {
      q: 'A list has $9$ items and the value $7$ appears exactly $3$ times. Is $7$ in the answer?',
      choices: [
        { text: 'No, it needs at least $4$ copies', why: 'It must appear more than $3$ times.', right: true },
        { text: 'Yes, it is a third of the list', why: 'The task needs more than a third.' },
        { text: 'Only if no other value appears $4$ times', why: 'Each value is judged on its own count.' }
      ]
    }
  ],
  history: 'Robert Boyer and J Strother Moore found the one-slot version of this voting idea around 1980. In 1982 Jayadev Misra and David Gries published a version with $k - 1$ slots that finds every value appearing more than $n / k$ times. This problem is the case $k = 3$.',
  cost: {
    time: '$O(n)$',
    timeExplain: '$n$ is the number of items. One walk to cancel, and one to recount the survivors.',
    space: '$O(1)$',
    spaceExplain: 'Only two values and their counts are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/majority-element-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/majority-element-ii-n-by-3'
  }
};
