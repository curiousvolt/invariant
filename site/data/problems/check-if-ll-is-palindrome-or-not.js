// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure isPalindrome(head):',
  '  pile = empty stack',
  '  for each node in list:',
  '    push node.val onto pile',
  '  for each node in list:',
  '    if node.val != pop from pile:',
  '      return false',
  '  return true'
];

const fast = [
  'procedure isPalindrome(head):',
  '  slow = head, fast = head',
  '  while fast is not null and fast.next is not null:',
  '    slow = slow.next, fast = fast.next.next',
  '  back = null',
  '  while slow is not null:',
  '    rest = slow.next',
  '    slow.next = back',
  '    back = slow, slow = rest',
  '  front = head',
  '  while back is not null:',
  '    if front.val != back.val:',
  '      return false',
  '    front = front.next, back = back.next',
  '  return true'
];

export default {
  slug: 'check-if-ll-is-palindrome-or-not',
  topic: 'linked-list',
  title: 'Check if LL is Palindrome or Not',
  summary: 'Does a linked list read the same from both ends? The list has at least one node.',
  defaultInput: { head: [1, 4, 6, 4, 1] },
  extraInputs: [{ head: [5] }, { head: [2, 7] }, { head: [3, 8, 8, 3] }, { head: [1, 2, 2, 5] }],
  makeInput() {
    const half = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 6));
    const head = [...half, ...[...half].reverse().slice(Math.floor(Math.random() * 2))];
    if (Math.random() < 0.4) head[Math.floor(Math.random() * head.length)] = 7 + Math.floor(Math.random() * 3);
    return { head };
  },
  expected({ head }) {
    return head.join(' ') === [...head].reverse().join(' ');
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> a(1 + rand() % 7);',
    '    for (int& v : a) v = rand() % 2;',
    '    ListNode* head = nullptr;',
    '    for (int i = (int)a.size() - 1; i >= 0; --i) { ListNode* q = new ListNode(a[i]); q->next = head; head = q; }',
    '    if (isPalindrome(head) != (a == vector<int>(a.rbegin(), a.rend()))) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a plain list you compare the two ends. In a chain, one of the ends cannot be walked from.',
    uses: [
      { title: 'Three tricks in one', detail: 'Find the middle, turn a list around, walk two lists together. All three come back in many tasks.' },
      { title: 'Turning a part around', detail: 'If you cannot walk backwards, turn the road around.' }
    ]
  },
  story: {
    title: 'Fold the list in the middle',
    text: 'Write the list on a strip of paper and fold it in the middle. If it reads the same from both ends, equal numbers now lie on top of each other. In the list, folding means: find the middle and turn the second half around. Then two fingers, one from each end, walk to the middle and compare. The first difference is the answer "it does not".'
  },
  guessFirst: {
    question: 'Which list reads the same from both ends?',
    choices: ['$1, 2, 1, 2$', '$2, 1, 1, 2$', '$1, 1, 2, 2$'],
    correctIndex: 1,
    explanation: 'First and last are $2$, the two in the middle are $1$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'stack',
      name: 'Compare with a stack',
      wasteful: null,
      idea: 'Push all values onto a stack. Walk again and compare each value with the one on top.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <stack>',
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'bool isPalindrome(ListNode* head) {',
        '    stack<int> pile;',
        '    ListNode* p = head;',
        '    while (p != nullptr) {',
        '        pile.push(p->val);',
        '        p = p->next;',
        '    }',
        '    p = head;',
        '    while (p != nullptr) {',
        '        if (p->val != pile.top()) {',
        '            return false;',
        '        }',
        '        pile.pop();',
        '        p = p->next;',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you compare?',
          answer: 'The list with itself, read backwards.',
          choices: [
            { text: 'Forwards with backwards', why: 'They must be the same at each place.', right: true },
            { text: 'Each node with its neighbour', why: 'Neighbours may differ.' },
            { text: 'The first with the last node only', why: 'The nodes between them matter too.' }
          ],
          code: ['compare the list with its reverse'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One walk to collect, one to compare.',
          choices: [
            { text: 'Collect all values, then compare', why: 'The last value must be known before the first comparison.', right: true },
            { text: 'Compare while collecting', why: 'At the first node the last one is still unknown.' },
            { text: 'Walk to the end for each node', why: 'That would take about $n^2$ steps.' }
          ],
          code: ['for each node: store its value', 'for each node: compare with the stored values, last one first'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which stored value is compared with the first node?',
          answer: 'The last one, which lies on top.',
          choices: [
            { text: 'The top of the stack', why: 'It is the value of the last node.', right: true },
            { text: 'The bottom of the stack', why: 'That is the first value itself.' },
            { text: 'All of them', why: 'Each node has just one partner.' }
          ],
          code: ['for each node: push its value', 'for each node: compare it with a popped value'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How much is stored?',
          answer: 'One value for each node.',
          choices: [
            { text: 'All $n$ values', why: 'That is the price of this way.', right: true },
            { text: 'Only the last value', why: 'The others are needed too.' },
            { text: 'Nothing', why: 'You cannot walk backwards, so something must be stored.' }
          ],
          code: [slow[0], slow[1], slow[2], slow[3], slow[4], '    a difference: return false', slow[7]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you know the answer?',
          answer: 'At the first difference, or after the last node.',
          choices: [
            { text: 'One difference is enough for `false`', why: 'Only `true` needs all comparisons.', right: true },
            { text: 'One match is enough for `true`', why: 'A later pair can still differ.' },
            { text: 'Always at the end', why: 'A difference settles it earlier.' }
          ],
          code: slow,
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the answer for one node?',
          answer: '`true`. It is compared with itself.',
          choices: [
            { text: '`true`', why: 'One value reads the same both ways.', right: true },
            { text: '`false`', why: 'There is nothing that differs.' },
            { text: 'It depends on the value', why: 'Each value equals itself.' }
          ],
          code: slow,
          added: [2, 7]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const pile = [];
        let asks = 0;
        const push = (at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val })), edges: head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), pointers: at < n ? { p: `n${at}` } : {}, active: at < n ? [`n${at}`] : [] }, trays: [{ label: 'pile (top on the right)', items: pile.map((i) => ({ id: i, val: head[i] })), active: pile.length ? [pile.length - 1] : [] }], vars: {}, ...o });
        push(n, { say: 'The pile is empty.', pseudoLine: 1, cppLine: 10 });
        for (let i = 0; i < n; i++) {
          pile.push(i);
          push(i, { say: `Push ${head[i]}.`, pseudoLine: [2, 3], cppLine: [12, 13, 14] });
        }
        for (let i = 0; i < n; i++) {
          const top = head[pile.at(-1)];
          const same = top === head[i];
          const o = { say: `Compare ${head[i]} with the top of the pile, ${top}.`, pseudoLine: [4, 5], cppLine: [17, 18] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`This node holds ${head[i]}, and ${top} lies on top. What now?`, ['Take it off and go on', same ? 'Both are equal.' : 'They differ.', same], ['Return false', same ? 'There is no difference here.' : 'One difference is enough.', !same], ['Return true', i === n - 1 && same ? 'That comes after this last step.' : same ? 'The other nodes are not compared yet.' : 'They differ.']);
          }
          push(i, o);
          if (!same) {
            push(i, { say: `${head[i]} and ${top} differ. It does not read the same.`, pseudoLine: 6, cppLine: 19, result: false });
            return steps;
          }
          pile.pop();
        }
        push(n, { say: 'All pairs are equal. It reads the same from both ends.', pseudoLine: 7, cppLine: 24, result: true });
        return steps;
      }
    },
    {
      id: 'turn-the-second-half',
      name: 'Turn the second half around',
      wasteful: 'A copy of every value is stored.',
      idea: 'Find the middle with a slow and a fast finger. Turn the part from the middle on around. Then compare from both ends.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'bool isPalindrome(ListNode* head) {',
        '    ListNode* slow = head;',
        '    ListNode* fast = head;',
        '    while (fast != nullptr && fast->next != nullptr) {',
        '        slow = slow->next;',
        '        fast = fast->next->next;',
        '    }',
        '    ListNode* back = nullptr;',
        '    while (slow != nullptr) {',
        '        ListNode* rest = slow->next;',
        '        slow->next = back;',
        '        back = slow;',
        '        slow = rest;',
        '    }',
        '    ListNode* front = head;',
        '    while (back != nullptr) {',
        '        if (front->val != back->val) {',
        '            return false;',
        '        }',
        '        front = front->next;',
        '        back = back->next;',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you walk from the end to the middle?',
          answer: 'Turn the arrows of the second half around.',
          choices: [
            { text: 'Turn the second half around', why: 'Then its arrows lead from the end to the middle.', right: true },
            { text: 'Follow the arrows backwards', why: 'A node does not know who points to it.' },
            { text: 'Start at the head each time', why: 'It works but takes about $n^2$ steps.' }
          ],
          code: ['turn the second half around and compare both halves'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which three loops follow each other?',
          answer: 'Find the middle, turn around, compare.',
          choices: [
            { text: 'Middle, turn, compare', why: 'Each is a simple walk.', right: true },
            { text: 'Compare, turn, middle', why: 'You cannot compare before the half is turned.' },
            { text: 'Count, sort, compare', why: 'Sorting would destroy the order.' }
          ],
          code: ['find the middle', 'turn the second half around', 'compare from both ends'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the moves when turning one node around?',
          answer: 'Remember the rest, turn the arrow, step on.',
          choices: [
            { text: 'Save the next node, point back, step on', why: 'Without saving it, the rest would be lost.', right: true },
            { text: 'Point back, save the next node, step on', why: 'By then the arrow no longer leads to the rest.' },
            { text: 'Swap the values of two nodes', why: 'Only arrows are turned.' }
          ],
          code: ['find the middle with slow and fast', 'for each node from slow on: let it point to the one before', 'for each pair from both ends: compare'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `back` after the second loop?',
          answer: 'The last node, now the front of the turned half.',
          choices: [
            { text: 'The old last node', why: 'It is the start for the walk from the end.', right: true },
            { text: 'The middle', why: 'The middle is the last one of the turned half.' },
            { text: '`null`', why: 'That is `slow`.' }
          ],
          code: ['procedure isPalindrome(head):', '  slow = middle of the list', ...fast.slice(4, 11), '    a difference: return false', ...fast.slice(13)],
          added: [2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the comparing end?',
          answer: 'When the turned half has ended.',
          choices: [
            { text: 'When `back` is `null`', why: 'Then every pair was compared.', right: true },
            { text: 'When `front` is `null`', why: '`front` may still have nodes before it.' },
            { text: 'When `front` equals `back`', why: 'With an even length they never stand on the same node.' }
          ],
          code: fast,
          added: [1, 2, 3, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'With an odd length, the middle node is in the turned half. Is that a problem?',
          answer: 'It is not. It is compared with itself.',
          choices: [
            { text: 'It is not', why: 'Both fingers stand on it in the last comparison.', right: true },
            { text: 'It must be cut out first', why: 'Comparing it with itself does no harm.' },
            { text: 'The answer is then always `false`', why: '$1, 2, 1$ gives `true`.' }
          ],
          code: fast,
          added: [5, 14]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const next = head.map((_, i) => (i + 1 < n ? i + 1 : null));
        const push = (fingers, o) => {
          const pointers = Object.fromEntries(Object.entries(fingers).filter(([, i]) => i !== null && i < n).map(([k, i]) => [k, `n${i}`]));
          steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val })), edges: next.flatMap((t, i) => (t === null ? [] : [{ from: `n${i}`, to: `n${t}`, ...(t < i ? { tone: 'sage' } : {}) }])), pointers, active: Object.values(pointers) }, vars: {}, ...o });
        };
        let [slow_, fast_, asks] = [0, 0, 0];
        push({ slow: 0, fast: 0 }, { say: 'First find the middle. Both fingers start at the head.', pseudoLine: 1, cppLine: [9, 10] });
        while (fast_ < n && fast_ + 1 < n) {
          slow_++;
          fast_ += 2;
          push({ slow: slow_, fast: fast_ }, { say: `slow one step, fast two. slow stands on ${head[slow_]}.`, pseudoLine: [2, 3], cppLine: [11, 12, 13] });
        }
        const mid = slow_;
        let back = null;
        let curr = slow_;
        push({ slow: curr }, { say: `Turn everything from ${head[mid]} on around.`, pseudoLine: 4, cppLine: 15 });
        while (curr !== null) {
          const rest = next[curr];
          next[curr] = back;
          back = curr;
          curr = rest;
          push({ back, slow: curr }, { say: `${head[back]} now leads ${next[back] === null ? 'to nothing' : `back to ${head[next[back]]}`}.`, pseudoLine: [5, 6, 7, 8], cppLine: [16, 17, 18, 19, 20] });
        }
        let front = 0;
        push({ front, back }, { say: 'Compare from both ends.', pseudoLine: 9, cppLine: 22 });
        while (back !== null) {
          const same = head[front] === head[back];
          const o = { say: `front holds ${head[front]}, back holds ${head[back]}.`, pseudoLine: [10, 11], cppLine: [23, 24] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`front holds ${head[front]}, back holds ${head[back]}. What now?`, ['Both step on', same ? 'They are equal.' : 'They differ.', same], ['Return false', same ? 'There is no difference here.' : 'One difference is enough.', !same], ['Return true', next[back] === null && same ? 'That comes after this last step.' : same ? 'There are more pairs.' : 'They differ.']);
          }
          push({ front, back }, o);
          if (!same) {
            push({ front, back }, { say: `${head[front]} and ${head[back]} differ. It does not read the same.`, pseudoLine: 12, cppLine: 25, result: false });
            return steps;
          }
          front = next[front];
          back = next[back];
          push({ front, back }, { say: back === null ? 'Both step on. The turned half has ended.' : 'Both step on.', pseudoLine: 13, cppLine: [27, 28] });
        }
        push({}, { say: 'All pairs are equal. It reads the same from both ends.', pseudoLine: 14, cppLine: 30, result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Losing the rest of the list while turning an arrow around.',
    'Comparing until `front` is `null` instead of `back`.',
    'Forgetting that the list stays changed. If it is needed later, the half must be turned back.'
  ],
  quiz: [
    {
      q: 'The list has $8$ nodes. How many comparisons does the second way make at most?',
      choices: [
        { text: '$4$', why: 'The turned half has four nodes.', right: true },
        { text: '$8$', why: 'Each comparison settles two nodes.' },
        { text: '$7$', why: 'Neighbours are not compared.' }
      ]
    },
    {
      q: 'Where does the last node of the first half point after turning?',
      choices: [
        { text: 'Still to the old middle', why: 'Only arrows of the second half were turned.', right: true },
        { text: 'To `null`', why: 'Nobody changed it.' },
        { text: 'To the last node', why: 'That would need another change.' }
      ]
    },
    {
      q: 'Why could you stop halfway in the way with the stack?',
      choices: [
        { text: 'After half of the nodes, every pair was compared once', why: 'The second half repeats the same pairs.', right: true },
        { text: 'The stack is empty by then', why: 'Half of the values still lie on it.' },
        { text: 'You could not', why: 'It gives the same answer.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Three short walks of about $n / 2$ rounds each.',
    space: '$O(1)$',
    spaceExplain: 'A few fingers. No values are copied.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-if-ll-is-palindrome-or-not',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/check-if-a-linked-list-is-a-palindrome'
  }
};
