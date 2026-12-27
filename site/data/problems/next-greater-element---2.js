const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'next-greater-element---2',
  topic: 'stacks-queues',
  title: 'Next Greater Element - 2',
  summary: 'The numbers stand in a circle: after the last one comes the first again. For each number, find the first larger one that follows it, or $-1$ if there is none.',
  defaultInput: { nums: [3, 1, 4, 2, 1] },
  extraInputs: [{ nums: [5] }, { nums: [2, 2, 2] }, { nums: [5, 4, 3, 2, 1] }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 3);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ nums }) {
    return nums.map((x, i) => [...nums.slice(i + 1), ...nums.slice(0, i)].find((y) => y > x) ?? -1);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int n = a.size();',
    '    vector<int> r(n, -1);',
    '    for (int i = 0; i < n; ++i) for (int d = 1; d < n; ++d) if (a[(i + d) % n] > a[i]) { r[i] = a[(i + d) % n]; break; }',
    '    return r;',
    '  };',
    '  vector<vector<int>> fixed = {{1, 2, 1}, {1, 2, 3, 4, 3}, {5}, {3, 3}, {}, {9, 1, 8, 2, 7}};',
    '  for (auto& f : fixed) if (nextLarger(f) != ref(f)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 15);',
    '    for (int& x : a) x = rand() % 12;',
    '    if (nextLarger(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'To deal with a circle, walk around it twice.',
    uses: [
      { title: 'A round table', detail: 'Everybody looks to the left for the first person who is taller. The last seat looks on at the first one.' },
      { title: 'Prices that repeat each week', detail: 'After which day does the price rise above today\'s? After Sunday the week starts again.' }
    ]
  },
  story: {
    title: 'A circle is a line that is read twice',
    text: 'You could write the list down twice in a row and use the ordinary method. But copying is not even necessary. Count from $0$ to $2n - 1$ and take the remainder when dividing by $n$: that brings you back to the start by itself. In the second round nobody new has to wait. The second round only helps those who are still waiting.'
  },
  guessFirst: {
    question: 'The circle is [5, 1, 2]. What is the next larger number for the $2$?',
    choices: ['$5$', '$-1$', '$1$'],
    correctIndex: 0,
    explanation: 'After the $2$ the circle goes on with the $5$, and $5$ is larger than $2$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'look-around',
      name: 'Walk on for each number',
      wasteful: null,
      idea: 'For each number, go forward step by step, at most once around the circle, until a larger number appears.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'answer = array of size n filled with -1',
        'for i from 0 to n - 1:',
        '  for d from 1 to n - 1:',
        '    j = (i + d) % n',
        '    if nums[j] > nums[i]:',
        '      answer[i] = nums[j]',
        '      break',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> nextLarger(const vector<int>& nums) {',
        '    int n = nums.size();',
        '    vector<int> answer(n, -1);',
        '    for (int i = 0; i < n; i++) {',
        '        for (int d = 1; d < n; d++) {',
        '            int j = (i + d) % n;',
        '            if (nums[j] > nums[i]) {',
        '                answer[i] = nums[j];',
        '                break;',
        '            }',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How would you find the answer for one number by hand?',
          answer: 'Walk on from it, past the end to the start, until a larger number comes.',
          choices: [
            { text: 'Go forward around the circle until something larger comes', why: 'That is exactly what the task says.', right: true },
            { text: 'Take the largest number of the circle', why: 'A smaller but nearer one may come first.' },
            { text: 'Look only at the neighbour', why: 'The next larger one can be further away.' }
          ],
          code: ['for each number, walk forward around the circle to the first larger one'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two loops do you need?',
          answer: 'One over all numbers, and one that walks forward from each of them.',
          choices: [
            { text: 'One over the numbers, one over the steps forward', why: 'Each number looks for itself.', right: true },
            { text: 'Two loops from $0$ to $n - 1$ that both start at the front', why: 'The search must begin right after the number.' },
            { text: 'One loop is enough', why: 'Here each number may need up to $n - 1$ looks.' }
          ],
          code: ['for each position i:', '  for each step d forward:', '    look at the number d places further on'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'There are $5$ numbers. You are at position $3$ and go $4$ steps forward. Where are you?',
          answer: 'At position $(3 + 4) \\bmod 5 = 2$.',
          choices: [
            { text: 'Position $2$', why: 'The remainder brings you back to the start of the list.', right: true },
            { text: 'Position $7$', why: 'There is no such position in a list of $5$.' },
            { text: 'Position $4$', why: 'That is only one step forward.' }
          ],
          code: ['for each position i:', '  for each step d forward:', '    j = (i + d) % n', '    look at nums[j]'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you put into the answer before the search begins?',
          answer: '$-1$ for each number. It stays if nothing larger is found.',
          choices: [
            { text: '$-1$ everywhere', why: 'Then "not found" needs no extra step.', right: true },
            { text: '$0$ everywhere', why: '$0$ could be mistaken for a real number.' },
            { text: 'The numbers themselves', why: 'A number is never its own answer.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'for i from 0 to n - 1:', '  for d from 1 to n - 1:', '    j = (i + d) % n', '    look at nums[j]'],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'You have found a larger number. Why do you stop the walk?',
          answer: 'Only the first larger one counts.',
          choices: [
            { text: 'The task wants the first one', why: 'Going on would overwrite it with a later one.', right: true },
            { text: 'There cannot be another one', why: 'There can, but it does not count.' },
            { text: 'The circle has ended', why: 'It may not have.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'for i from 0 to n - 1:', '  for d from 1 to n - 1:', '    j = (i + d) % n', '    if nums[j] > nums[i]:', '      answer[i] = nums[j]', '      break', 'return answer'],
          added: [5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does `d` stop at $n - 1$?',
          answer: 'With $n$ steps you would be back at the number itself.',
          choices: [
            { text: '$n$ steps lead back to the start', why: 'A number is not larger than itself, so that look is useless.', right: true },
            { text: 'The last number has no next one', why: 'In a circle it has.' },
            { text: 'Otherwise the program would crash', why: 'It would not, thanks to the remainder.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'for i from 0 to n - 1:', '  for d from 1 to n - 1:', '    j = (i + d) % n', '    if nums[j] > nums[i]:', '      answer[i] = nums[j]', '      break', 'return answer'],
          added: [3]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const answer = Array(n).fill(-1);
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: tiles(nums), trays: [tray('answer', answer)], vars: { n }, ...o });
        push({ say: 'Fill the answer with -1. After the last position comes position 0 again.', pseudoLine: [0, 1], cppLine: [4, 5] });
        for (let i = 0; i < n; i++) {
          let d = 1;
          while (d < n && nums[(i + d) % n] <= nums[i]) d++;
          const j = (i + d) % n;
          const right = d < n ? nums[j] : -1;
          if (asks < 2 && n > 2 && (i + d >= n || i === 0)) {
            asks++;
            const round = [...nums.slice(i + 1), ...nums.slice(0, i)];
            push({
              say: `Now the ${nums[i]} at position ${i} looks around the circle.`, active: [i], pseudoLine: 2, cppLine: 6,
              ask: ask(`After the ${nums[i]} at position ${i} come ${round.join(', ')}. What is its answer?`,
                [`${right}`, d < n ? `It is the first one larger than ${nums[i]}.` : `None of them is larger than ${nums[i]}.`, true],
                ['-1', `There is a larger one: ${right}.`],
                [`${Math.max(...round)}`, Math.max(...round) > nums[i] ? 'That is the largest, but another larger one comes first.' : `It is not larger than ${nums[i]}.`],
                [`${Math.min(...round)}`, `It is not larger than ${nums[i]}.`], [`${Math.max(...nums) + 1}`, 'This number is not in the circle.'], [`${Math.max(...nums) + 2}`, 'This number is not in the circle.'])
            });
          }
          if (d < n) answer[i] = nums[j];
          push({ say: d < n ? `${nums[j]} at position ${j} is the first larger number after ${nums[i]}${i + d >= n ? ', past the end of the list' : ''}.` : `Once around the circle: nothing is larger than ${nums[i]}.`, active: [i], found: d < n ? [j] : [], ...(d < n ? { pseudoLine: [5, 6, 7], cppLine: [9, 10, 11] } : { pseudoLine: [3, 4], cppLine: [7, 8] }) });
        }
        push({ say: `The answer is ${answer.join(', ')}.`, pseudoLine: 8, cppLine: 15, result: [...answer] });
        return steps;
      }
    },
    {
      id: 'two-rounds',
      name: 'Two rounds with a stack',
      wasteful: 'Many numbers walk over the same small neighbours again and again, although one larger number could answer all of them at once.',
      idea: 'Let numbers wait on a stack until a larger one comes. Go around the circle twice. In the second round nobody new is added, and the waiting ones get their last chance.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'answer = array of size n filled with -1',
        'waiting = empty list',
        'for turn from 0 to 2 * n - 1:',
        '  i = turn % n',
        '  while waiting is not empty and nums[waiting[length of waiting - 1]] < nums[i]:',
        '    j = waiting[length of waiting - 1]',
        '    answer[j] = nums[i]',
        '    waiting.pop_back()',
        '  if turn < n:',
        '    append i to waiting',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> nextLarger(const vector<int>& nums) {',
        '    int n = nums.size();',
        '    vector<int> answer(n, -1);',
        '    vector<int> waiting;',
        '    for (int turn = 0; turn < 2 * n; turn++) {',
        '        int i = turn % n;',
        '        while (!waiting.empty() && nums[waiting.back()] < nums[i]) {',
        '            int j = waiting.back();',
        '            answer[j] = nums[i];',
        '            waiting.pop_back();',
        '        }',
        '        if (turn < n) {',
        '            waiting.push_back(i);',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A large number comes. Which earlier numbers does it answer?',
          answer: 'All waiting numbers that are smaller. It is the first larger one they meet.',
          choices: [
            { text: 'Every smaller one that is still waiting', why: 'If something larger had come before, they would not be waiting.', right: true },
            { text: 'Only its left neighbour', why: 'Others further back may be waiting too.' },
            { text: 'All numbers of the list', why: 'Larger ones are not answered by it.' }
          ],
          code: ['let numbers wait until a larger one comes by; go around twice'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens for each number that comes by?',
          answer: 'First it serves the waiting ones that are smaller, then it waits itself.',
          choices: [
            { text: 'Serve the smaller ones, then join the queue of waiting numbers', why: 'Served ones never come back.', right: true },
            { text: 'Join first, then serve', why: 'Then it would stand in front of the ones it should serve.' },
            { text: 'Compare it with all numbers', why: 'The waiting ones are enough.' }
          ],
          code: ['for each number, going around twice:', '  it answers all waiting numbers that are smaller', '  then it waits itself'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In which order are the waiting numbers looked at?',
          answer: 'From the newest back. The newest is the smallest, so you can stop at the first one that is not smaller.',
          choices: [
            { text: 'The newest first', why: 'Waiting numbers never grow from old to new, so the rest is at least as large.', right: true },
            { text: 'The oldest first', why: 'The oldest is the largest and may block the view.' },
            { text: 'In any order', why: 'Then you would have to look at all of them.' }
          ],
          code: ['for each number, going around twice:', '  while the newest waiting number is smaller: answer it and let it go', '  then it waits itself'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep of a waiting number, its value or its position?',
          answer: 'Its position. You need it to write the answer, and the value can be looked up.',
          choices: [
            { text: 'The position', why: 'The same value may stand in several places.', right: true },
            { text: 'The value', why: 'You would not know where to write the answer.' },
            { text: 'Both must be kept', why: 'The position gives you the value.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'waiting = empty list', 'for turn from 0 to 2 * n - 1:', '  i = turn % n', '  while the newest waiting number is smaller: answer it and let it go', '  then it waits itself'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does nobody new wait in the second round?',
          answer: 'Each number is waiting already or has its answer. Adding it again would only repeat work.',
          choices: [
            { text: 'They have all been added in the first round', why: 'The second round exists only to serve.', right: true },
            { text: 'The second round is only for the largest number', why: 'It serves everyone who still waits.' },
            { text: 'There would be no room', why: 'There would, but it is useless.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'waiting = empty list', 'for turn from 0 to 2 * n - 1:', '  i = turn % n', '  while waiting is not empty and nums[waiting[length of waiting - 1]] < nums[i]:', '    j = waiting[length of waiting - 1]', '    answer[j] = nums[i]', '    waiting.pop_back()', '  if turn < n:', '    append i to waiting', 'return answer'],
          added: [5, 6, 7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Who is still waiting after both rounds?',
          answer: 'The largest number, and its equals. Nothing is larger, so $-1$ stays.',
          choices: [
            { text: 'All copies of the largest number', why: 'They have met every number and none was larger.', right: true },
            { text: 'Nobody', why: 'The largest number can never be served.' },
            { text: 'The last number of the list', why: 'In the second round it meets all the others.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'waiting = empty list', 'for turn from 0 to 2 * n - 1:', '  i = turn % n', '  while waiting is not empty and nums[waiting[length of waiting - 1]] < nums[i]:', '    j = waiting[length of waiting - 1]', '    answer[j] = nums[i]', '    waiting.pop_back()', '  if turn < n:', '    append i to waiting', 'return answer'],
          added: [1, 11]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const answer = Array(n).fill(-1);
        const waiting = [];
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: tiles(nums), trays: [{ label: 'waiting, newest last', items: waiting.map((i) => ({ id: `w${i}`, val: nums[i] })), active: [] }, tray('answer', answer)], vars: { n }, ...o });
        push({ say: 'Fill the answer with -1. Nobody is waiting yet.', pseudoLine: [0, 1, 2], cppLine: [4, 5, 6] });
        for (let step = 0; step < 2 * n; step++) {
          const i = step % n;
          const x = nums[i];
          const gone = waiting.filter((j) => nums[j] < x);
          const vars = { round: step < n ? 1 : 2, i };
          if (step === n) push({ say: 'The second round begins. Nobody new will wait now.', vars, pseudoLine: 4, cppLine: 8, active: [0] });
          if (asks < 3 && waiting.length > 1 && (gone.length || asks < 1 || step >= n)) {
            asks++;
            push({
              say: `${x} comes by. Waiting are ${waiting.map((j) => nums[j]).join(', ')}.`, vars, pseudoLine: 4, cppLine: 8, active: [i],
              ask: ask(`${waiting.map((j) => nums[j]).join(', ')} are waiting, and ${x} comes by${step >= n ? ' in the second round' : ''}. Who gets an answer?`,
                [gone.length ? gone.map((j) => nums[j]).join(', ') : 'Nobody', gone.length ? `They are smaller than ${x}.` : `The newest, ${nums[waiting[waiting.length - 1]]}, is not smaller than ${x}.`, true],
                [waiting.map((j) => nums[j]).join(', '), `Only numbers smaller than ${x} are answered.`], ['Nobody', `Some of them are smaller than ${x}.`],
                [`Only ${nums[waiting[0]]}`, 'The newest is served first, and only if it is smaller.'], [`Only ${nums[waiting[waiting.length - 1]]}`, gone.length ? 'Others are smaller too.' : `It is not smaller than ${x}.`], ['The largest one', 'It is the last that could be served.'])
            });
          }
          while (waiting.length && nums[waiting[waiting.length - 1]] < x) {
            const j = waiting.pop();
            answer[j] = x;
            push({ say: `${nums[j]} from position ${j} gets the answer ${x}.`, vars, pseudoLine: [5, 6, 7, 8], cppLine: [9, 10, 11, 12], active: [i], found: [j] });
          }
          if (step < n) {
            waiting.push(i);
            push({ say: `${x} now waits for something larger.`, vars, pseudoLine: [9, 10], cppLine: [14, 15], active: [i] });
          }
        }
        if (!asks) push({ say: 'Both rounds are over.', pseudoLine: 4, cppLine: 8, ask: ask('A number is still waiting after two rounds. What does that mean?', ['Nothing in the circle is larger', 'It has met every other number.', true], ['It needs a third round', 'It would meet the same numbers again.'], ['It was forgotten', 'Each number that came by was compared with it or with a smaller one.']) });
        push({ say: `Those still waiting keep -1. The answer is ${answer.join(', ')}.`, pseudoLine: 11, cppLine: 18, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Going around only once. Numbers near the end then miss the larger ones at the start.',
    'Adding every number again in the second round. It does no harm to the answer, but it doubles the stack.',
    'Treating an equal number as larger.'
  ],
  quiz: [
    {
      q: 'The circle is [1, 3, 2]. What are the answers?',
      choices: [
        { text: '$3, -1, 3$', why: 'The 2 goes on to 1 and then to 3.', right: true },
        { text: '$3, -1, -1$', why: 'The 2 may look past the end.' },
        { text: '$3, 2, 1$', why: 'The answers must be larger numbers.' }
      ]
    },
    {
      q: 'All numbers are equal. What are the answers?',
      choices: [
        { text: '$-1$ for each', why: 'Equal is not larger.', right: true },
        { text: 'The number itself for each', why: 'Nothing in the circle is larger.' },
        { text: '$-1$ only for the first', why: 'The same holds for every position.' }
      ]
    },
    {
      q: 'The list has $6$ numbers. Which position does step $8$ look at?',
      choices: [
        { text: '$2$', why: '8 divided by 6 leaves 2.', right: true },
        { text: '$8$', why: 'The positions go from 0 to 5.' },
        { text: '$1$', why: 'That is step 7.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'With the stack each of the $n$ numbers waits once and leaves at most once. Looking around for each number takes up to $n^2$ steps.',
    space: '$O(n)$',
    spaceExplain: 'The waiting positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/next-greater-element---2',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/next-greater-element-ii-circular-array'
  }
};
