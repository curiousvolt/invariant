import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'majority-element-ii',
  topic: 'arrays',
  title: 'Majority Element-II',
  summary: 'Find all elements that appear strictly more than $\\lfloor n / 3 \\rfloor$ times in an array, returned in ascending order.',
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
      travel('M44 48C44 74 110 74 110 84', 'sage', '2.8s') +
      travel('M176 48C176 74 110 74 110 84', 'clay', '2.8s') +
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
    hook: 'Extending vote cancellation from one slot to two slots shows how heavy-hitter algorithms spot frequent items in massive streams using tiny fixed memory.',
    uses: [
      {
        title: 'Network heavy-hitter detection',
        detail: 'Routers track the top traffic sources exceeding a fixed fraction $1/k$ of packets using only $k - 1$ counters instead of storing every IP address.'
      },
      {
        title: 'Consensus and quorum checks',
        detail: 'Distributed systems count votes across replicas to find values that cross a strict threshold such as one-third or one-half.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Why can at most two values appear more than $\\lfloor n / 3 \\rfloor$ times? Because three distinct values each appearing at least $\\lfloor n / 3 \\rfloor + 1$ times would require at least $3(\\lfloor n / 3 \\rfloor + 1) > n$ slots — impossible. This exact pigeonhole rule generalizes to any threshold $n / k$: keeping $k - 1$ candidate counters and cancelling $k$ distinct items at a time guarantees every true heavy hitter survives.'
  },
  guessFirst: {
    question: 'After finishing the two-slot cancellation pass, are the surviving `cand1` and `cand2` guaranteed to appear more than $\\lfloor n / 3 \\rfloor$ times?',
    choices: [
      'No — an array like `[1, 2, 3, 4]` still leaves survivors, so a second pass is required to verify their true counts',
      'Yes — any value with `cnt > 0` after cancellation must appear more than $\\lfloor n / 3 \\rfloor$ times',
      'Only `cand1` is guaranteed; `cand2` needs verification'
    ],
    correctIndex: 0,
    explanation: 'Cancellation guarantees that every true $> \\lfloor n / 3 \\rfloor$ element survives, not the converse. On `[1, 2, 3, 4]`, `1, 2, 3` cancel out and `4` survives with `cnt1 = 1`, even though `4` only appears once ($1 \\le \\lfloor 4 / 3 \\rfloor$).'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'hash-map',
      name: 'Frequency map',
      wasteful: null,
      idea: 'Count how many times each value appears in a hash map, then collect every key whose count is strictly greater than $\\lfloor n / 3 \\rfloor$.',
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
          question: 'What is the most straightforward way to find every value appearing more than $\\lfloor n / 3 \\rfloor$ times?',
          answer: 'Tally the frequency of each distinct value, then keep the ones whose tally beats $\\lfloor n / 3 \\rfloor$.',
          code: [
            'count every value in a table, then return those with count > floor(n / 3)'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (count loop & filter loop)',
          question: 'What two loops do we need?',
          answer: 'One loop over `nums` to build the frequency map, and a second loop over the map entries to collect winners.',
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
          question: 'How does each pass update its state?',
          answer: 'Pass 1 adds $1$ to `freq[x]`; pass 2 checks whether `count` exceeds the threshold and appends `val` to `ans`.',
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
          question: 'Which two containers do we initialize before the loops?',
          answer: 'An empty map `freq` for counts and an empty list `ans` for the qualifying values.',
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
          question: 'Why must the check be strictly `count > floor(n / 3)` rather than `>=`?',
          answer: 'On `n = 6`, $\\lfloor 6 / 3 \\rfloor = 2$, so a value appearing twice is only $1/3$ of the array; it must appear at least $3$ times to exceed $n / 3$.',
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
          question: 'What if no value crosses the threshold, or `nums` is empty?',
          answer: '`ans` simply stays empty `[]`. Sorting `ans` before returning gives a consistent ascending order (and sorts at most $2$ items).',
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
          say: `Start with an empty frequency map. Threshold is > floor(${n}/3) = ${limit}.`,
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
            say: `Read nums[${i}] = ${x}. Update freq[${x}] = ${freq.get(x)}.`,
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
        for (const [val, cnt] of freq.entries()) {
          const ok = cnt > limit;
          if (ok) ans.push(val);
          steps.push({
            items: snap(),
            trays: [
              mapTray(val),
              { label: 'ans', items: ans.map((v) => ({ id: `a-${v}`, val: v })), active: ok ? [ans.length - 1] : [] }
            ],
            say: ok
              ? `freq[${val}] = ${cnt} > ${limit}. Add ${val} to ans!`
              : `freq[${val}] = ${cnt} <= ${limit}. Skip ${val}.`,
            vars: { val, cnt, limit },
            pseudoLine: ok ? [5, 6] : 5,
            cppLine: ok ? [13, 14] : 13,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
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
            ? `Done! Values appearing more than ${limit} times: [${ans.join(', ')}].`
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
      name: 'Two-slot cancellation',
      wasteful: 'A frequency map uses $O(n)$ extra memory to count every distinct value, even though at most two values can ever exceed $\\lfloor n / 3 \\rfloor$.',
      idea: 'Keep only two candidate slots `(cand1, cnt1)` and `(cand2, cnt2)`. Cancel triples of three distinct values in pass 1, then recount the surviving candidates in pass 2 to verify they exceed $\\lfloor n / 3 \\rfloor$.',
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
          question: 'Since at most two values can exceed $n / 3$, how can we eliminate non-winners using only two counters?',
          answer: 'Hold up to two candidates; whenever a third different value arrives, cancel one copy of all three together. Then recount any survivors.',
          code: [
            'cancel triples of 3 distinct values with 2 slots, then verify the survivors'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (cancel pass & verify pass)',
          question: 'Why do we make two linear passes over `nums`?',
          answer: 'Pass 1 narrows all values down to at most two surviving candidates; pass 2 counts their real frequencies.',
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
          question: 'What are the five cases for an element `x` in pass 1?',
          answer: 'Matches `cand1`, matches `cand2`, fills empty slot 1, fills empty slot 2, or cancels one vote from both slots.',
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
          question: 'What state variables do we initialize before pass 1 and pass 2?',
          answer: 'Two candidate/count pairs `(cand1, cnt1)` and `(cand2, cnt2)` starting at `0`, plus verification counters `v1 = 0, v2 = 0`.',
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
          question: 'Why must we check `x == cand2` BEFORE checking `cnt1 == 0`?',
          answer: 'If slot 1 just dropped to `0` and `x` already equals `cand2`, checking `cnt1 == 0` first would put the same value into both slots!',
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
          question: 'Why do we guard pass 2 with `cnt1 > 0` and `cnt2 > 0`, and check `v1 > floor(n / 3)`?',
          answer: 'Guarding with `cnt > 0` ignores empty slots (so `0` is never counted falsely), and comparing against `floor(n / 3)` drops false survivors before sorting and returning `ans`.',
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
          say: `Pass 1: find up to two candidate survivors (threshold > ${limit}).`,
          vars: { n, limit, cnt1: 0, cnt2: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          let msg = '';
          let pLine = 1;
          let cLine = 6;
          let activeSlots = [];

          if (cnt1 > 0 && x === cand1) {
            cnt1++;
            msg = `nums[${i}] = ${x} matches slot 1 -> cnt1 becomes ${cnt1}.`;
            pLine = 2;
            cLine = [7, 8];
            activeSlots = [0];
          } else if (cnt2 > 0 && x === cand2) {
            cnt2++;
            msg = `nums[${i}] = ${x} matches slot 2 -> cnt2 becomes ${cnt2}.`;
            pLine = 3;
            cLine = [9, 10];
            activeSlots = [1];
          } else if (cnt1 === 0) {
            cand1 = x;
            cnt1 = 1;
            msg = `Slot 1 is empty -> claim cand1 = ${x} (cnt1 = 1).`;
            pLine = 4;
            cLine = [11, 12];
            activeSlots = [0];
          } else if (cnt2 === 0) {
            cand2 = x;
            cnt2 = 1;
            msg = `Slot 2 is empty -> claim cand2 = ${x} (cnt2 = 1).`;
            pLine = 5;
            cLine = [13, 14];
            activeSlots = [1];
          } else {
            cnt1--;
            cnt2--;
            msg = `nums[${i}] = ${x} differs from both ${cand1} and ${cand2} -> cancel one vote from each!`;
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
          say: 'Pass 2: recount the surviving candidate(s) to check if they truly exceed floor(n / 3).',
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
              say: `Verify: nums[${i}] = ${x} matches a survivor (v1 = ${v1}, v2 = ${v2}).`,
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
            ? `Verified! Elements appearing > ${limit} times: [${ans.join(', ')}].`
            : `Neither survivor exceeded ${limit}. Return [].`,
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
    'Checking `cnt1 == 0` before checking `x == cand2`, which can assign the same value to both candidate slots at once.',
    'Skipping the second verification pass and assuming every survivor with `cnt > 0` appears more than $\\lfloor n / 3 \\rfloor$ times.',
    'Using `>=` instead of `>` against $\\lfloor n / 3 \\rfloor$, which wrongly accepts values appearing exactly $n / 3$ times.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two linear passes: one to cancel triples and one to verify the at most two survivors.',
    space: '$O(1)$',
    spaceExplain: 'Only two candidate values and their counters are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/majority-element-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/majority-element-ii-n-by-3'
  }
};
