// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, k, v]) => (v === undefined ? `${name} ${k}` : `${name} ${k}=${v}`);

const plan = [
  'line[f] = list of the pairs used f times, latest in front',
  'node = map from key to its pair, least = 0',
  'procedure use(key):',
  '  move node[key] from line[f] to the front of line[f + 1]',
  '  if line[f] is empty and f == least: least = least + 1',
  'procedure get(key):',
  '  if key is not in node: return -1',
  '  use(key), return its value',
  'procedure put(key, value):',
  '  if key is in node: write value, use(key), return',
  '  if all places are taken:',
  '    remove the last pair of line[least], and its key from node',
  '  add (key, value) at the front of line[1], least = 1'
];

export default {
  slug: 'lfu-cache',
  topic: 'stacks-queues',
  title: 'LFU Cache',
  summary: 'Build a store with room for a few pairs of key and value. `get(key)` returns the value, or $-1$ if the key is not there. `put(key, value)` stores a pair. If there is no room, the pair that was used least often is thrown out, and among equals the one whose last use is longest ago. Storing, changing and getting each count as one use.',
  defaultInput: { room: 2, calls: [['put', 1, 10], ['put', 2, 20], ['get', 1], ['put', 3, 30], ['get', 2], ['get', 3], ['put', 4, 40], ['get', 1], ['get', 3]] },
  extraInputs: [{ room: 1, calls: [['put', 1, 5], ['get', 1], ['put', 2, 6], ['get', 1], ['get', 2]] }, { room: 2, calls: [['get', 7]] }],
  makeInput() {
    const room = 2 + Math.floor(Math.random() * 2);
    const key = () => 1 + Math.floor(Math.random() * (room + 2));
    const calls = [['put', key(), 10 + Math.floor(Math.random() * 80)]];
    while (calls.length < 9) calls.push(Math.random() < 0.55 ? ['put', key(), 10 + Math.floor(Math.random() * 80)] : ['get', key()]);
    return { room, calls: [...calls, ['get', key()]] };
  },
  expected({ room, calls }) {
    // note for each key how often and when it was used last
    const [value, count, used, out] = [{}, {}, {}, []];
    calls.forEach(([name, k, v], time) => {
      if (name === 'get') out.push(k in value ? value[k] : -1);
      if (name === 'get' && !(k in value)) return;
      if (name === 'put') {
        if (!(k in value) && Object.keys(value).length === room) {
          const old = Object.keys(value).sort((x, y) => count[x] - count[y] || used[x] - used[y])[0];
          delete value[old];
        }
        if (!(k in value)) count[k] = 0;
        value[k] = v;
      }
      count[k]++;
      used[k] = time;
    });
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    int room = 1 + rand() % 4;',
    '    LFUCache mine(room);',
    '    map<int, vector<int>> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      int k = rand() % 7;',
    '      if (rand() % 2) {',
    '        int want = ref.count(k) ? ref[k][0] : -1;',
    '        if (ref.count(k)) { ref[k][1]++; ref[k][2] = i; }',
    '        if (mine.get(k) != want) return 1;',
    '      } else {',
    '        int v = rand() % 100;',
    '        mine.put(k, v);',
    '        if (ref.count(k)) { ref[k] = {v, ref[k][1] + 1, i}; continue; }',
    '        if ((int)ref.size() == room) { auto old = ref.begin(); for (auto it = ref.begin(); it != ref.end(); ++it) if (make_pair(it->second[1], it->second[2]) < make_pair(old->second[1], old->second[2])) old = it; ref.erase(old); }',
    '        ref[k] = {v, 1, i};',
    '      }',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A book you open every week should not go back to the shelf just because you opened another one today.',
    uses: [
      { title: 'Popular things stay', detail: 'A store for videos or pages may prefer what is asked for often to what was asked for last.' },
      { title: 'Sorting by a small number', detail: 'One list for each count keeps everything in order without ever sorting.' }
    ]
  },
  story: {
    title: 'A house with floors',
    text: 'Imagine a house where a pair lives on the floor of its number of uses. New ones move in on floor $1$. With each use, a pair moves up one floor and takes the first room there. When room is needed, go to the lowest floor where someone lives. There, the one at the end of the corridor has waited longest and must leave. You need to remember which floor is the lowest. That is easy: it changes only when the last one moves up from it, or when a new one moves in on floor $1$.'
  },
  guessFirst: {
    question: '$A$ was used $3$ times, $B$ once just now, $C$ once long ago. Who is thrown out?',
    choices: ['$A$', '$B$', '$C$'],
    correctIndex: 2,
    explanation: '$B$ and $C$ have the smallest count, and the last use of $C$ is longer ago.'
  },
  onlyOneNote: 'You could store the count and the time with each pair and search for the smallest when room is needed. That takes a step for each pair.',
  approaches: [
    {
      id: 'list-per-count',
      name: 'One list for each count',
      wasteful: null,
      idea: 'Keep one linked list for each number of uses. A map leads from the key to its pair. A variable knows the smallest count in use.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <list>',
        '#include <unordered_map>',
        '#include <vector>',
        'using namespace std;',
        '',
        'struct Entry {',
        '    int key;',
        '    int value;',
        '    int count;',
        '};',
        '',
        'class LFUCache {',
        '    int room;',
        '    int least = 0;',
        '    unordered_map<int, list<Entry>> line;',
        '    unordered_map<int, list<Entry>::iterator> node;',
        '    void use(int key) {',
        '        auto it = node[key];',
        '        int f = it->count;',
        '        it->count = f + 1;',
        '        line[f + 1].splice(line[f + 1].begin(), line[f], it);',
        '        if (line[f].empty() && f == least) {',
        '            least++;',
        '        }',
        '    }',
        'public:',
        '    LFUCache(int size) {',
        '        room = size;',
        '    }',
        '    int get(int key) {',
        '        if (!node.count(key)) {',
        '            return -1;',
        '        }',
        '        use(key);',
        '        return node[key]->value;',
        '    }',
        '    void put(int key, int value) {',
        '        if (node.count(key)) {',
        '            node[key]->value = value;',
        '            use(key);',
        '            return;',
        '        }',
        '        if ((int)node.size() == room) {',
        '            node.erase(line[least].back().key);',
        '            line[least].pop_back();',
        '        }',
        '        line[1].push_front({key, value, 1});',
        '        node[key] = line[1].begin();',
        '        least = 1;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What decides who is thrown out?',
          answer: 'First the number of uses, then the time of the last use.',
          choices: [
            { text: 'The smallest count, and among equals the oldest use', why: 'So both must be kept.', right: true },
            { text: 'Only the time of the last use', why: 'That is the LRU rule.' },
            { text: 'Only the count', why: 'With equal counts it must still be clear who goes.' }
          ],
          code: ['group the pairs by their count; throw out the oldest of the lowest group'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How can you avoid searching for the smallest count?',
          answer: 'Keep a list for each count and remember the smallest one in use.',
          choices: [
            { text: 'One list per count, plus the smallest count', why: 'Then the right list is found at once.', right: true },
            { text: 'Sort the pairs after each call', why: 'That takes far too long.' },
            { text: 'Look through all pairs', why: 'That is a step for each pair.' }
          ],
          code: ['use(key): move the pair up to the list of the next count', 'get(key): use it, return its value', 'put(key, value): store it with count 1, throw one out if needed'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A pair with count $2$ is used. What happens?',
          answer: 'It moves to the front of the list for count $3$.',
          choices: [
            { text: 'It goes to the front of list $3$', why: 'Among those with $3$ uses, its use is the latest.', right: true },
            { text: 'It goes to the end of list $3$', why: 'The end is for those whose use is longest ago.' },
            { text: 'It goes to the front of list $2$', why: 'Its count has grown.' }
          ],
          code: ['use(key): move the pair from line[f] to the front of line[f + 1]', 'get(key): use(key), return its value', 'put(key, value):', '  known key: write value, use(key)', '  new key: throw one out if needed, add it to line[1]'],
          added: [0, 1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The lists, a map from keys to pairs, and the smallest count.',
          choices: [
            { text: '`line`, `node` and `least`', why: 'Each pair also knows its own count.', right: true },
            { text: 'Only the lists', why: 'Then a key could not be found quickly.' },
            { text: 'Only the map', why: 'Then you would have to search for the smallest count.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], 'procedure get(key):', '  use(key), return its value', 'procedure put(key, value):', '  known key: write value, use(key)', '  new key: throw one out if needed, add it to line[1]'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does `least` grow in `use`?',
          answer: 'When the pair was the last one in the lowest list.',
          choices: [
            { text: 'When the lowest list has become empty', why: 'The pair now has one use more, so the new smallest count is one larger.', right: true },
            { text: 'At every use', why: 'Others may still have the old count.' },
            { text: 'Never', why: 'Then it could lead to an empty list.' }
          ],
          code: [...plan.slice(0, 6), plan[7], plan[8], plan[9], '  new key: throw one out if needed, add it to line[1]'],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is `least` after a new key was stored?',
          answer: '$1$. The new pair has one use.',
          choices: [
            { text: '$1$', why: 'Nothing can have a smaller count.', right: true },
            { text: 'As before', why: 'The new pair may have a smaller count than all others.' },
            { text: '$0$', why: 'Storing counts as a use.' }
          ],
          code: plan,
          added: [6, 10, 11, 12]
        }
      ],
      generateSteps({ room, calls }) {
        const steps = [];
        const count = {};
        const value = {};
        const line = {}; // for each count the keys, the latest use first
        const out = [];
        let [least, asks] = [0, 0];
        const push = (c, o, lit = null) => {
          const floors = Object.keys(line).map(Number).filter((f) => line[f].length).sort((x, y) => x - y);
          steps.push({ items: [], trays: [tray('calls', calls.map(showCall), c >= 0 && c < calls.length ? [c] : []), ...floors.map((f) => tray(`used ${f} ${f === 1 ? 'time' : 'times'} (oldest on the right)`, line[f].map((k) => `${k}:${value[k]}`), lit === null ? [] : [line[f].indexOf(lit)].filter((x) => x >= 0))), tray('returned', out)], vars: { room, least }, ...o });
        };
        const use = (k) => {
          const f = count[k];
          line[f] = line[f].filter((x) => x !== k);
          count[k] = f + 1;
          line[f + 1] = [k, ...(line[f + 1] || [])];
          const up = !line[f].length && f === least;
          if (up) least++;
          return `${k} moves from count ${f} to count ${f + 1}.${up ? ` The smallest count is now ${least}.` : ''}`;
        };
        push(-1, { say: `There is room for ${room} ${room === 1 ? 'pair' : 'pairs'}. Nothing is stored yet.`, pseudoLine: [0, 1], cppLine: [12, 13, 14, 15] });
        calls.forEach(([name, k, v], c) => {
          const known = k in count;
          if (name === 'get') {
            const o = { say: `get ${k}: is the key in the map?`, pseudoLine: [5, 6], cppLine: [29, 30] };
            if (asks < 1) {
              asks++;
              o.ask = known ? ask(`${k} was used ${count[k]} ${count[k] === 1 ? 'time' : 'times'} so far. What happens on get ${k}?`, [`It moves to count ${count[k] + 1}, in front`, 'A get is a use, and it is the latest one.', true], [`It moves to count ${count[k] + 1}, at the end`, 'The end is for the oldest use.'], ['Its count stays', 'A get counts as a use.']) : ask(`${k} is not stored. What does get return?`, ['-1', 'That is the agreed sign.', true], ['0', '0 could be a real value.'], [`${k}`, 'That is the key.']);
            }
            push(c, o, k);
            if (!known) {
              out.push(-1);
              push(c, { say: `The key ${k} is not there. Return -1.`, pseudoLine: 6, cppLine: 31 });
              return;
            }
            const what = use(k);
            out.push(value[k]);
            push(c, { say: `${what} Return ${value[k]}.`, pseudoLine: [3, 4, 7], cppLine: [17, 18, 19, 20, 21, 33, 34] }, k);
            return;
          }
          if (known) {
            value[k] = v;
            const what = use(k);
            push(c, { say: `put ${k}=${v}: the key is known. Write the new value. ${what}`, pseudoLine: [8, 9], cppLine: [36, 37, 38, 39, 40] }, k);
            return;
          }
          if (Object.keys(count).length === room) {
            const old = line[least].at(-1);
            const o = { say: `put ${k}=${v}: a new key, and there is no room. The smallest count is ${least}.`, pseudoLine: [8, 10], cppLine: [36, 42] };
            if (asks < 4) {
              asks++;
              const rest = Object.keys(count).map(Number).filter((x) => x !== old);
              o.ask = ask(`${k} is new, and all room is taken. Which key is thrown out?`, [`${old}`, line[least].length > 1 ? `Several were used ${least} ${least === 1 ? 'time' : 'times'}. The last use of ${old} is longest ago.` : `It has the smallest count, ${least}.`, true], ...rest.map((x) => [`${x}`, count[x] > least ? `It was used ${count[x]} times, more often than ${old}.` : `It was used later than ${old}.`]), [`${k}`, 'The new one is to be stored.'], ['None', 'There is no room for one more.']);
            }
            push(c, o, old);
            line[least] = line[least].slice(0, -1);
            delete count[old];
            push(c, { say: `Throw out ${old}, from its list and from the map.`, pseudoLine: 11, cppLine: [43, 44] });
          }
          count[k] = 1;
          value[k] = v;
          line[1] = [k, ...(line[1] || [])];
          least = 1;
          push(c, { say: `Store ${k}=${v} with count 1. The smallest count is 1.`, pseudoLine: 12, cppLine: [46, 47, 48] }, k);
        });
        push(calls.length, { say: `All calls are done. The gets returned ${out.join(', ')}.`, pseudoLine: [0, 1], cppLine: [14, 15], result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to set `least` to $1$ when a new key is stored.',
    'Putting a used pair at the end of its new list instead of the front.',
    'Not counting a `put` for a known key as a use.'
  ],
  quiz: [
    {
      q: 'Why is `least + 1` right when the lowest list becomes empty in `use`?',
      choices: [
        { text: 'The pair that left it now has exactly this count', why: 'So the next list cannot be empty.', right: true },
        { text: 'There is always a pair on each level', why: 'Levels can be empty, but not this one.' },
        { text: 'It is only a guess', why: 'It is certain, for the pair has just moved there.' }
      ]
    },
    {
      q: 'A pair was used $100$ times last year and never since. What does LFU do with it?',
      choices: [
        { text: 'It keeps it for a long time', why: 'Others must reach its count first. That is a weakness of this rule.', right: true },
        { text: 'It throws it out first', why: 'That is what LRU would do.' },
        { text: 'Its count shrinks with time', why: 'Not in this simple version.' }
      ]
    },
    {
      q: 'All pairs always have count $1$. Which rule does LFU follow then?',
      choices: [
        { text: 'The same as LRU', why: 'Among equals the oldest use decides.', right: true },
        { text: 'It throws out at random', why: 'The second rule settles it.' },
        { text: 'The largest key goes', why: 'Keys play no role.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each call makes a few look-ups and changes a few arrows.',
    space: '$O(c)$',
    spaceExplain: 'One pair and one map entry for each of the $c$ places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/lfu-cache',
    blog: null
  }
};
