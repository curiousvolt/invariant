export default {
  slug: 'koko-eating-bananas',
  topic: 'binary-search',
  title: 'Koko eating bananas',
  summary: 'There are piles of bananas and $h$ hours. Each hour Koko picks one pile and eats up to `speed` bananas from it. Find the slowest whole speed at which all piles are finished in time.',
  defaultInput: { piles: [3, 6, 7, 11], h: 8 },
  extraInputs: [{ piles: [5], h: 5 }, { piles: [9], h: 1 }, { piles: [4, 4, 4], h: 3 }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 3);
    const piles = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 11));
    return { piles, h: n + Math.floor(Math.random() * (n + 3)) };
  },
  expected({ piles, h }) {
    for (let v = 1; v <= 1000; v++) {
      if (piles.reduce((t, p) => t + Math.ceil(p / v), 0) <= h) return v;
    }
    return -1;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int h) {',
    '    for (int v = 1;; ++v) { long long t = 0; for (int p : a) { t += p / v; if (p % v) ++t; } if (t <= h) return v; }',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{3, 6, 7, 11}, 8}, {{30, 11, 23, 4, 20}, 5}, {{30, 11, 23, 4, 20}, 6}, {{1}, 1}, {{9}, 1}, {{9}, 100}, {{1, 1, 1}, 3}};',
    '  for (auto& f : fixed) if (slowestSpeed(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  if (slowestSpeed({1000000, 1000000}, 3) != 1000000) return 1;',
    '  if (slowestSpeed({1000000000, 1000000000, 1000000000, 1000000000, 1000000000}, 2000000000) != 3) return 1;',
    '  if (slowestSpeed({1000000000}, 1000000000) != 1) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = 1 + rand() % 60;',
    '    int h = n + rand() % 60;',
    '    if (slowestSpeed(a, h) != ref(a, h)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"How fast must I be?" is hard. "Is this speed enough?" is easy. Ask the easy question a few times and you have the answer to the hard one.',
    uses: [
      { title: 'How many helpers', detail: 'Find the smallest number of helpers that gets a job done by Friday: guess a number, check whether it is enough, and halve.' },
      { title: 'How low a setting', detail: 'Find the lowest brightness at which a text can still be read, by trying the middle of what is left.' }
    ]
  },
  story: {
    title: 'Searching a list that nobody wrote down',
    text: 'There is no sorted list in this task, and yet there is one. Write down every speed from $1$ upwards and next to it whether it is enough: no, no, no, yes, yes, yes. If a speed is enough, every faster one is too. So this is the "Lower Bound" search again, on answers that are worked out only when you look at them.'
  },
  guessFirst: {
    question: 'A pile has $7$ bananas and Koko eats $3$ an hour. She does not start another pile in the same hour. How long does the pile take?',
    choices: ['$2$ hours', '$3$ hours', '$2$ hours and $20$ minutes'],
    correctIndex: 1,
    explanation: '$3$, then $3$, then the last $1$. The third hour is used up even though little is left, so always round up.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'every-speed',
      name: 'Try every speed',
      wasteful: null,
      idea: 'Start at speed $1$ and work out the hours. If they are too many, try the next speed. The first one that is enough is the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure hoursFor(piles, speed):',
        '  hours = 0',
        '  for each p in piles:',
        '    hours = hours + (p + speed - 1) / speed',
        '  return hours',
        'procedure slowestSpeed(piles, h):',
        '  speed = 1',
        '  while hoursFor(piles, speed) > h:',
        '    speed = speed + 1',
        '  return speed'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long hoursFor(const vector<int>& piles, int speed) {',
        '    long long hours = 0;',
        '    for (int p : piles) {',
        '        hours += (p + speed - 1LL) / speed;',
        '    }',
        '    return hours;',
        '}',
        '',
        'int slowestSpeed(const vector<int>& piles, int h) {',
        '    int speed = 1;',
        '    while (hoursFor(piles, speed) > h) {',
        '        speed++;',
        '    }',
        '    return speed;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You cannot work out the right speed directly. What can you easily work out?',
          answer: 'For a given speed, how many hours it takes. So try speeds and check them.',
          choices: [
            { text: 'How many hours a given speed needs', why: 'It is one small sum over the piles.', right: true },
            { text: 'The speed from the total number of bananas', why: 'Leftover bananas in a pile cost a whole hour, so the total does not tell you enough.' },
            { text: 'The speed from the largest pile', why: 'With many hours, a much slower speed can do.' }
          ],
          code: ['try the speeds 1, 2, 3, ... and stop at the first one that is fast enough'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats inside the check of one speed?',
          answer: 'For each pile, work out its hours and add them up.',
          choices: [
            { text: 'Working out the hours of each pile', why: 'Koko never shares an hour between piles, so each pile is counted by itself.', right: true },
            { text: 'Eating one banana at a time', why: 'A division gives the hours at once.' },
            { text: 'Sorting the piles', why: 'The order of the piles does not change the sum.' }
          ],
          code: ['for each speed from 1 up:', '  for each p in piles:', '    add the hours for this pile'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you write "$7$ bananas at speed $3$, rounded up" with whole-number division?',
          answer: '`(7 + 3 - 1) / 3 = 9 / 3 = 3`.',
          choices: [
            { text: '`(7 + 3 - 1) / 3`', why: 'Adding one less than the speed pushes every leftover up to the next whole number.', right: true },
            { text: '`7 / 3`', why: 'Whole-number division gives $2$ and forgets the last banana.' },
            { text: '`7 / 3 + 1`', why: 'It gives $3$ here, but for $6$ bananas it gives $3$ and not $2$.' }
          ],
          code: ['for each speed from 1 up:', '  for each p in piles:', '    hours = hours + (p + speed - 1) / speed'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'You put the check into its own function. What goes in and what comes out?',
          answer: 'The piles and a speed go in, the number of hours comes out.',
          choices: [
            { text: 'In: piles and speed. Out: hours', why: 'Then the search only has to compare one number with $h$.', right: true },
            { text: 'In: piles and hours. Out: speed', why: 'That is the hard question you started with.' },
            { text: 'In: one pile. Out: true or false', why: 'All piles together decide whether the time is enough.' }
          ],
          code: ['procedure hoursFor(piles, speed):', '  hours = 0', '  for each p in piles:', '    hours = hours + (p + speed - 1) / speed', '  return hours'],
          added: [0, 1, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Speed $3$ needs $10$ hours, and there are $8$. What now?',
          answer: 'It is too slow. Go on to speed $4$.',
          choices: [
            { text: 'Try the next faster speed', why: 'More speed can only mean fewer hours.', right: true },
            { text: 'Try a slower speed', why: 'That takes even longer.' },
            { text: 'Return $3$', why: '$10$ hours do not fit into $8$.' }
          ],
          code: ['procedure hoursFor(piles, speed):', '  hours = 0', '  for each p in piles:', '    hours = hours + (p + speed - 1) / speed', '  return hours', 'procedure slowestSpeed(piles, h):', '  speed = 1', '  while hoursFor(piles, speed) > h:', '    speed = speed + 1', '  return speed'],
          added: [5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are $4$ piles and only $3$ hours. What would happen?',
          answer: 'The loop would never end: each pile needs at least one hour at any speed. The task promises at least as many hours as piles.',
          choices: [
            { text: 'No speed is enough, so the loop would never end', why: 'Four piles need four hours, however fast she eats.', right: true },
            { text: 'She needs a very high speed', why: 'She still cannot eat from two piles in one hour.' },
            { text: 'The answer is $0$', why: 'Speed $0$ eats nothing, and dividing by $0$ is an error.' }
          ],
          code: ['procedure hoursFor(piles, speed):', '  hours = 0', '  for each p in piles:', '    hours = hours + (p + speed - 1) / speed', '  return hours', 'procedure slowestSpeed(piles, h):', '  speed = 1', '  while hoursFor(piles, speed) > h:', '    speed = speed + 1', '  return speed'],
          added: [7]
        }
      ],
      generateSteps({ piles, h }) {
        const items = piles.map((val, id) => ({ id, val }));
        const steps = [];
        const tried = [];
        let per = [];
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [
            { label: 'hours for each pile', items: per.map((val, id) => ({ id: `h${id}`, val })), active: [] },
            { label: 'speeds tried', items: tried.map(([v, ok]) => ({ id: `v${v}`, val: `${v}: ${ok ? 'yes' : 'no'}` })), active: tried.length ? [tried.length - 1] : [] }
          ],
          ...o
        });
        push({ say: `Finish all piles within ${h} hours. Begin with speed 1.`, vars: { h, speed: 1 }, pseudoLine: 6, cppLine: 12 });
        let speed = 1;
        let asks = 0;
        for (;;) {
          per = piles.map((p) => Math.ceil(p / speed));
          const hours = per.reduce((a, b) => a + b, 0);
          const ok = hours <= h;
          push({ say: `Speed ${speed}: ${per.join(' + ')} = ${hours} hours.`, vars: { h, speed, hours }, pseudoLine: [2, 3, 4], cppLine: [5, 6, 8], active: piles.map((_, i) => i) });
          if (asks < 3 && (ok || asks < 2)) {
            asks++;
            push({
              say: `There are ${h} hours, and speed ${speed} needs ${hours}.`,
              ask: {
                q: `Speed ${speed} needs ${hours} hours and there are ${h}. What next?`,
                choices: [
                  { text: `Try speed ${speed + 1}`, why: ok ? `Speed ${speed} is already enough, and a faster one is not the slowest.` : `${hours} is more than ${h}, so she must be faster.`, right: !ok },
                  { text: `Return ${speed}`, why: ok ? 'It is enough, and all slower speeds have failed.' : `${hours} hours do not fit into ${h}.`, right: ok },
                  { text: 'Try a slower speed', why: 'All slower speeds have been tried or do not exist.' }
                ]
              },
              vars: { h, speed, hours }, pseudoLine: 7, cppLine: 13
            });
          }
          tried.push([speed, ok]);
          if (ok) {
            push({ say: `${hours} hours fit into ${h}. Speed ${speed} is the slowest that works.`, vars: { h, speed, hours }, pseudoLine: 9, cppLine: 16, result: speed });
            return steps;
          }
          push({ say: `${hours} is more than ${h}. Speed ${speed} is too slow.`, vars: { h, speed, hours }, pseudoLine: [7, 8], cppLine: [13, 14] });
          speed++;
        }
      }
    },
    {
      id: 'search-the-answer',
      name: 'Binary search on the speed',
      wasteful: 'When a speed is too slow, all slower speeds are too slow as well, but they are still checked one by one.',
      idea: 'The speeds answer no, no, yes, yes. Look for the first yes between $1$ and the largest pile by halving, just like a lower bound.',
      hasCallStack: false,
      pseudo: [
        'procedure hoursFor(piles, speed):',
        '  hours = 0',
        '  for each p in piles:',
        '    hours = hours + (p + speed - 1) / speed',
        '  return hours',
        'procedure slowestSpeed(piles, h):',
        '  low = 1',
        '  high = max(piles)',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if hoursFor(piles, mid) <= h:',
        '      high = mid',
        '    else:',
        '      low = mid + 1',
        '  return low'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long hoursFor(const vector<int>& piles, int speed) {',
        '    long long hours = 0;',
        '    for (int p : piles) {',
        '        hours += (p + speed - 1LL) / speed;',
        '    }',
        '    return hours;',
        '}',
        '',
        'int slowestSpeed(const vector<int>& piles, int h) {',
        '    int low = 1;',
        '    int high = 1;',
        '    for (int p : piles) {',
        '        high = max(high, p);',
        '    }',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (hoursFor(piles, mid) <= h) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Speed $6$ is too slow. What do you know about speed $2$, without any sum?',
          answer: 'It is too slow as well. So one check can rule out many speeds.',
          choices: [
            { text: 'It is too slow too', why: 'Eating slower never takes less time.', right: true },
            { text: 'It may still be enough', why: 'Every pile takes at least as long as at speed $6$.' },
            { text: 'Nothing', why: 'Speed and hours always move in opposite directions.' }
          ],
          code: ['check the middle speed; the answer tells you which half to keep'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which search do you know that finds the first yes in a row of no, no, yes, yes?',
          answer: 'The lower bound. Here the "list" is made of speeds, and the question is "is it fast enough?".',
          choices: [
            { text: 'The lower bound', why: 'It keeps halving until only the turning point is left.', right: true },
            { text: 'Linear search', why: 'That is the slow version you want to replace.' },
            { text: 'Searching for the number $h$ in the piles', why: 'The hours are not one of the piles.' }
          ],
          code: ['while more than one speed is left:', '  check the middle speed', '  keep the half with the first yes'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does one look at the middle cost here?',
          answer: 'One pass over all the piles, because the answer has to be worked out.',
          choices: [
            { text: 'One pass over the piles', why: 'The check adds up the hours of each pile.', right: true },
            { text: 'A single comparison', why: 'That is so for a sorted list. Here the answer is not stored anywhere.' },
            { text: 'One pass over the speeds', why: 'You check just one speed at a time.' }
          ],
          code: ['while more than one speed is left:', '  mid = low + (high - low) / 2', '  work out hoursFor(piles, mid) and compare with h', '  keep the half with the first yes'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The piles are $3, 6, 7, 11$. Why is it pointless to look above speed $11$?',
          answer: 'At speed $11$ every pile already takes one hour, and it cannot take less.',
          choices: [
            { text: 'At $11$ each pile takes one hour, the least possible', why: 'So the largest pile is always a speed that works.', right: true },
            { text: 'Koko cannot eat faster than that', why: 'She could, but it would not save any time.' },
            { text: 'The sum of the hours would grow again', why: 'It stays at one hour for each pile.' }
          ],
          code: ['low = 1', 'high = max(piles)', 'while more than one speed is left:', '  mid = low + (high - low) / 2', '  work out hoursFor(piles, mid) and compare with h', '  keep the half with the first yes'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle speed is fast enough. Which speeds are left?',
          answer: 'That one and all slower ones: `high = mid`. A slower one may be enough too.',
          choices: [
            { text: 'This one and the slower ones', why: 'You want the slowest that works, and this one may be it.', right: true },
            { text: 'Only the faster ones', why: 'They work, but none of them is the slowest.' },
            { text: 'Only the slower ones', why: 'If they all fail, you have thrown the answer away.' }
          ],
          code: ['low = 1', 'high = max(piles)', 'while low < high:', '  mid = low + (high - low) / 2', '  if hoursFor(piles, mid) <= h:', '    high = mid', '  else:', '    low = mid + 1'],
          added: [2, 4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The piles can have a billion bananas and there can be many of them. What can go wrong in C++?',
          answer: 'The sum of the hours can go over the limit of an `int`. Use `long long` for it.',
          choices: [
            { text: 'The sum of the hours can overflow an `int`', why: 'At speed $1$ the hours equal the total number of bananas.', right: true },
            { text: 'The search takes too many rounds', why: 'A billion speeds need only about $30$ rounds.' },
            { text: '`low` can pass `high`', why: 'They meet, and then the loop stops.' }
          ],
          code: ['procedure hoursFor(piles, speed):', '  hours = 0', '  for each p in piles:', '    hours = hours + (p + speed - 1) / speed', '  return hours', 'procedure slowestSpeed(piles, h):', '  low = 1', '  high = max(piles)', '  while low < high:', '    mid = low + (high - low) / 2', '    if hoursFor(piles, mid) <= h:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [0, 1, 2, 3, 4, 14]
        }
      ],
      generateSteps({ piles, h }) {
        const items = piles.map((val, id) => ({ id, val }));
        const top = Math.max(...piles);
        const steps = [];
        let low = 1;
        let high = top;
        let per = [];
        const push = ({ mid, ...o }) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [
            { label: 'hours for each pile', items: per.map((val, id) => ({ id: `h${id}`, val })), active: [] },
            { label: 'speeds still possible', items: Array.from({ length: high - low + 1 }, (_, k) => ({ id: `v${low + k}`, val: low + k })), active: mid === undefined || mid < low || mid > high ? [] : [mid - low] }
          ],
          ...o
        });
        push({ say: `Finish all piles within ${h} hours. The answer is a speed from 1 to ${top}, the largest pile.`, vars: { h, low, high }, pseudoLine: [6, 7], cppLine: [13, 14, 15, 16] });
        let asks = 0;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          per = piles.map((p) => Math.ceil(p / mid));
          const hours = per.reduce((a, b) => a + b, 0);
          const ok = hours <= h;
          push({ mid, say: `Check the middle speed ${mid}: ${per.join(' + ')} = ${hours} hours.`, vars: { h, low, high, mid, hours }, pseudoLine: [9, 10], cppLine: [19, 20], active: piles.map((_, i) => i) });
          if (asks < 3 && mid > low) {
            asks++;
            push({
              mid,
              say: `Speed ${mid} needs ${hours} hours, and there are ${h}.`,
              ask: {
                q: `Speed ${mid} needs ${hours} hours and there are ${h}. Which speeds are still possible answers?`,
                choices: [
                  { text: `${low} to ${mid}`, why: ok ? `${mid} works, so nothing faster can be the slowest.` : `${mid} is too slow, and so is everything below it.`, right: ok },
                  { text: `${mid + 1} to ${high}`, why: ok ? 'They all work, but they are faster than needed.' : `${mid} and everything slower is ruled out.`, right: !ok },
                  { text: `Only ${mid}`, why: ok ? 'A slower speed may be enough too.' : 'It has just failed.' }
                ]
              },
              vars: { h, low, high, mid, hours }, pseudoLine: 10, cppLine: 20
            });
          }
          if (ok) high = mid;
          else low = mid + 1;
          push({ mid, say: ok ? `${hours} hours fit. Keep speed ${mid} and drop the faster ones.` : `${hours} hours are too many. Drop speed ${mid} and the slower ones.`, vars: { h, low, high, mid }, pseudoLine: ok ? 11 : [12, 13], cppLine: ok ? 21 : [22, 23] });
        }
        per = piles.map((p) => Math.ceil(p / low));
        push({ mid: low, say: `One speed is left. ${low} is the slowest that works, with ${per.reduce((a, b) => a + b, 0)} hours.`, vars: { h, low, high }, pseudoLine: 14, cppLine: 26, result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Rounding down in the check. The last few bananas of a pile still cost an hour.',
    'Dividing the total number of bananas by $h$. Hours cannot be shared between piles.',
    'Starting `low` at $0$, which leads to a division by zero.'
  ],
  quiz: [
    {
      q: 'The piles are [4, 4] and there are $2$ hours. What is the slowest speed?',
      choices: [
        { text: '$4$', why: 'Each pile must be finished in one hour.', right: true },
        { text: '$8$', why: 'Faster than needed: 4 an hour already empties each pile in one hour.' },
        { text: '$2$', why: 'Then each pile takes 2 hours, 4 in all.' }
      ]
    },
    {
      q: 'The piles are [5, 9] and there are $1{,}000$ hours. What is the slowest speed?',
      choices: [
        { text: '$1$', why: 'At speed 1 she needs 14 hours, which is plenty of time.', right: true },
        { text: '$0$', why: 'She would never finish.' },
        { text: '$9$', why: 'That is the fastest speed that is ever useful, not the slowest that works.' }
      ]
    },
    {
      q: 'What must be true so that you may search the answers by halving?',
      choices: [
        { text: 'If one value works, every larger one works too', why: 'Then there is one turning point, and each check tells you its side.', right: true },
        { text: 'The input list is sorted', why: 'The piles are not sorted here. The answers are what must be in order.' },
        { text: 'The answer is one of the numbers in the input', why: 'The speed need not equal any pile.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log m)$',
    timeExplain: 'With $n$ piles and a largest pile of $m$, there are about $\\log_2 m$ checks of $n$ steps each. Trying every speed takes up to $n \\times m$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Only a few numbers are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/koko-eating-bananas',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/koko-eating-bananas'
  }
};
