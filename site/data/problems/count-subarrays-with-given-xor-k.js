export default {
  slug: 'count-subarrays-with-given-xor-k',
  topic: 'hashing',
  title: 'Count subarrays with given xor K',
  summary: 'Count how many unbroken stretches of a list give exactly $k$ when all their numbers are combined with XOR.',
  defaultInput: { nums: [4, 2, 2, 6, 4], k: 6 },
  extraInputs: [{ nums: [0, 0, 0], k: 0 }, { nums: [5, 5, 5], k: 5 }, { nums: [1, 2, 3], k: 0 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    return { nums: Array.from({ length: n }, () => Math.floor(Math.random() * 8)), k: Math.floor(Math.random() * 8) };
  },
  expected({ nums, k }) {
    let count = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j <= nums.length; j++) {
        if (nums.slice(i, j).reduce((a, b) => a ^ b, 0) === k) count++;
      }
    }
    return count;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    long long c = 0; int n = a.size();',
    '    for (int i = 0; i < n; ++i) { int s = 0; for (int j = i; j < n; ++j) { s ^= a[j]; c += s == k; } }',
    '    return c;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 0}, {{0}, 0}, {{0, 0, 0}, 0}, {{4, 2, 2, 6, 4}, 6}, {{5, 6, 7, 8, 9}, 5}, {{3}, 3}, {{3}, 1}};',
    '  for (auto& f : fixed) if (countWithXor(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 16;',
    '    int k = rand() % 16;',
    '    if (countWithXor(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The running-total trick is not about adding. It works for anything you can undo, and XOR undoes itself.',
    uses: [
      { title: 'Light switches', detail: 'Pressing a switch twice changes nothing. XOR works like that for each bit, so it tracks which switches ended up flipped.' },
      { title: 'Odd and even counts', detail: 'Give each letter its own bit. The XOR of a stretch then shows which letters appear an odd number of times in it.' }
    ]
  },
  story: {
    title: 'What makes the trick work',
    text: 'For sums we cut off the front part by subtracting it. XOR has something even simpler: doing it a second time takes it away again, since $a \\oplus a = 0$. So the XOR of a stretch is the running XOR at its end combined with the running XOR just before its start. The front part appears in both and cancels.'
  },
  guessFirst: {
    question: 'You XOR all the numbers $7, 3, 9, 3, 7$ together. What is left?',
    choices: ['$9$', '$0$', '$29$'],
    correctIndex: 0,
    explanation: 'Each pair of equal numbers cancels, in whatever order they come. The two $7$s and the two $3$s vanish, and only $9$ remains.'
  },
  onlyOneNote: 'Trying every stretch works as well, just as in "Count subarrays with given sum". This lesson is about the one step that changes: what to look for when the numbers are combined with XOR.',
  approaches: [
    {
      id: 'prefix-xor',
      name: 'Tally of running XORs',
      wasteful: null,
      idea: 'Keep the running XOR and a tally of how often each value has appeared. At each number, every earlier running XOR equal to `total XOR k` gives one stretch.',
      hasCallStack: false,
      pseudo: [
        'seen = empty map',
        'seen[0] = 1',
        'total = 0',
        'count = 0',
        'for i from 0 to n - 1:',
        '  total = total XOR nums[i]',
        '  need = total XOR k',
        '  if need is in seen:',
        '    count = count + seen[need]',
        '  seen[total] = seen[total] + 1',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'long long countWithXor(const vector<int>& nums, int k) {',
        '    unordered_map<int, int> seen;',
        '    seen[0] = 1;',
        '    int total = 0;',
        '    long long count = 0;',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        total ^= nums[i];',
        '        int need = total ^ k;',
        '        if (seen.count(need)) {',
        '            count += seen[need];',
        '        }',
        '        seen[total]++;',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'XOR compares two numbers bit by bit and writes $1$ where they differ. What is $5 \\oplus 5$?',
          answer: '$0$. Equal numbers differ nowhere, so a number cancels itself.',
          choices: [
            { text: '$0$', why: 'There is no bit where they differ.', right: true },
            { text: '$10$', why: 'That is $5 + 5$. XOR does not add.' },
            { text: '$5$', why: 'That is $5 \\oplus 0$: nothing to flip.' }
          ],
          code: ['use a running XOR, and cut the front part off by XOR-ing it a second time'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'As with sums, you walk over the list once. What do you update at each number?',
          answer: 'The running XOR of everything from the start up to here.',
          choices: [
            { text: 'The XOR of everything so far', why: 'It plays the role of the running total.', right: true },
            { text: 'The XOR of the last two numbers', why: 'Stretches can be longer than two.' },
            { text: 'The sum of everything so far', why: 'A sum does not tell you the XOR.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total XOR nums[i]', '  count the stretches that end at i'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The running XOR is `total` and the front part you cut off has XOR `need`. What remains is `total XOR need`, and it must be $k$. What is `need`?',
          answer: '`need = total XOR k`. XOR both sides of `total XOR need = k` with `total`, and `total` cancels on the left.',
          choices: [
            { text: '`total XOR k`', why: '`total XOR (total XOR k)` is `k`, because `total` cancels.', right: true },
            { text: '`total - k`', why: 'That is right for sums. Subtracting does not undo XOR.' },
            { text: '`k`', why: 'That is right only when `total` is $0$.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total XOR nums[i]', '  need = total XOR k', '  count the earlier totals equal to need'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The value you need was seen $3$ times before. How many stretches with XOR $k$ end here?',
          answer: '$3$, one for each place. So the map keeps a tally for each running XOR.',
          choices: [
            { text: '$3$', why: 'Each earlier place gives another start.', right: true },
            { text: '$1$', why: 'Different starts make different stretches.' },
            { text: '$k$', why: 'The number of stretches comes from the tally, not from the goal.' }
          ],
          code: ['seen = empty map', 'total = 0', 'count = 0', 'for i from 0 to n - 1:', '  total = total XOR nums[i]', '  need = total XOR k', '  count = count + seen[need]', '  seen[total] = seen[total] + 1'],
          added: [0, 1, 2, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: '`need` has never been a running XOR. What do you do?',
          answer: 'Add nothing. Then note the current running XOR and go on.',
          choices: [
            { text: 'Add nothing and go on', why: 'There is no place to cut, so no stretch ends here with XOR $k$.', right: true },
            { text: 'Reset the running XOR to $0$', why: 'Later stretches may still start further back.' },
            { text: 'Add $1$', why: 'Something is counted only if a fitting start exists.' }
          ],
          code: ['seen = empty map', 'total = 0', 'count = 0', 'for i from 0 to n - 1:', '  total = total XOR nums[i]', '  need = total XOR k', '  if need is in seen:', '    count = count + seen[need]', '  seen[total] = seen[total] + 1'],
          added: [6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is $[6]$ and $k = 6$. The running XOR is $6$, so `need` is $6 \\oplus 6 = 0$. How is it found?',
          answer: 'Because `seen[0] = 1` was stored first: before any number, the running XOR is $0$.',
          choices: [
            { text: 'Because $0$ is stored once at the start', why: 'It stands for cutting nothing off.', right: true },
            { text: 'Because $6$ is in the list', why: 'You search among running XORs, not in the list.' },
            { text: 'It is not found, so the answer is $0$', why: 'The stretch $[6]$ has XOR $6$ and must count.' }
          ],
          code: ['seen = empty map', 'seen[0] = 1', 'total = 0', 'count = 0', 'for i from 0 to n - 1:', '  total = total XOR nums[i]', '  need = total XOR k', '  if need is in seen:', '    count = count + seen[need]', '  seen[total] = seen[total] + 1', 'return count'],
          added: [1, 10]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const seen = new Map([[0, 1]]);
        const steps = [];
        const bits = (x) => x.toString(2).padStart(3, '0');
        const push = ({ key, ...o }) => {
          const keys = [...seen.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [{ label: 'seen (running XOR: times)', items: keys.map((t) => ({ id: `t${t}`, val: `${t}: ${seen.get(t)}` })), active: key !== undefined && seen.has(key) ? [keys.indexOf(key)] : [] }],
            ...o
          });
        };
        let total = 0;
        let count = 0;
        let asks = 0;
        push({ key: 0, say: `Count the stretches whose XOR is ${k}. Before the list begins the running XOR is 0, seen once.`, vars: { k, total, count }, pseudoLine: [0, 1, 2, 3], cppLine: [5, 6, 7, 8] });
        nums.forEach((x, i) => {
          const before = total;
          total ^= x;
          const need = total ^ k;
          const more = seen.get(need) || 0;
          push({ say: `${before} XOR ${x} = ${total}. In bits: ${bits(before)} and ${bits(x)} give ${bits(total)}.`, vars: { i, total, count }, pseudoLine: 5, cppLine: 11, active: [i], pointers: { i } });
          if (asks < 3 && (more > 0 || i === 1)) {
            asks++;
            push({
              say: `The running XOR is ${total}, and k is ${k}. So need = ${total} XOR ${k} = ${need}.`,
              ask: {
                q: `You need an earlier running XOR of ${need}. Look at the map. How many stretches with XOR ${k} end at position ${i}?`,
                choices: [
                  { text: `${more}`, why: more ? `${need} was seen ${more} time${more === 1 ? '' : 's'}.` : `${need} has never been the running XOR.`, right: true },
                  { text: `${more === 1 ? 2 : 1}`, why: `Read the entry for ${need}: ${more ? `it was seen ${more} time${more === 1 ? '' : 's'}` : 'there is none'}.` },
                  { text: `${more > 2 ? 0 : 3}`, why: 'The tally in the map gives the number of starts.' }
                ]
              },
              vars: { i, total, need, count }, pseudoLine: 6, cppLine: 12, active: [i], pointers: { i }
            });
          }
          count += more;
          push({ key: need, say: more ? `${need} was seen ${more} time${more === 1 ? '' : 's'}. The count goes up to ${count}.` : `${need} is not in the map, so no stretch with XOR ${k} ends here.`, vars: { i, total, need, count }, pseudoLine: more ? [6, 7, 8] : [6, 7], cppLine: more ? [12, 13, 14] : [12, 13], active: [i], pointers: { i } });
          seen.set(total, (seen.get(total) || 0) + 1);
          push({ key: total, say: `Note the running XOR ${total}. It has been seen ${seen.get(total)} time${seen.get(total) === 1 ? '' : 's'}.`, vars: { i, total, count }, pseudoLine: 9, cppLine: 16, active: [i], pointers: { i } });
        });
        push({ say: `${count} stretch${count === 1 ? ' has' : 'es have'} XOR ${k}.`, vars: { k, count }, pseudoLine: 10, cppLine: 18, result: count });
        return steps;
      }
    }
  ],
  slips: [
    'Looking for `total - k`. That belongs to sums. For XOR it is `total XOR k`.',
    'Forgetting `seen[0] = 1` and missing the stretches that start at position $0$.',
    'In C++, writing `total ^ k == x` without brackets. `==` is worked out before `^`.'
  ],
  quiz: [
    {
      q: 'The running XOR is $5$ after position $1$ and again $5$ after position $4$. What is the XOR of positions $2$ to $4$?',
      choices: [
        { text: '$0$', why: 'It is $5 \\oplus 5$, and equal numbers cancel.', right: true },
        { text: '$5$', why: 'If those positions had XOR 5, the running XOR would have changed.' },
        { text: '$10$', why: 'XOR of the two running values, not their sum.' }
      ]
    },
    {
      q: 'What is $6 \\oplus 4$? In bits, $6$ is $110$ and $4$ is $100$.',
      choices: [
        { text: '$2$', why: 'They differ only in the middle bit: $010$.', right: true },
        { text: '$10$', why: 'That is their sum.' },
        { text: '$4$', why: '$100$ is what they share. XOR keeps what differs.' }
      ]
    },
    {
      q: 'Could you count stretches with a given largest number in this same way?',
      choices: [
        { text: 'It fails, because a maximum cannot be undone', why: 'From the largest of a long part you cannot take the front away again.', right: true },
        { text: 'It works, with a running maximum', why: 'If the front holds the largest number, the running maximum hides everything after it.' },
        { text: 'It works, but only for positive numbers', why: 'The sign makes no difference. The front part cannot be removed.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'One walk, with two XORs and two quick map operations per number.',
    space: '$O(n)$',
    spaceExplain: 'The tally holds up to $n + 1$ different running XORs.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-subarrays-with-given-xor-k',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-subarrays-with-a-given-xor-k'
  }
};
