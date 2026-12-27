// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, k, v]) => (v === undefined ? `${name} ${k}` : `${name} ${k}=${v}`);

const plan = [
  'line = empty doubly linked list, newest use in front',
  'node = empty map from key to its place in line',
  'procedure get(key):',
  '  if key is not in node: return -1',
  '  move node[key] to the front of line',
  '  return its value',
  'procedure put(key, value):',
  '  if key is in node:',
  '    write value into node[key], move it to the front',
  '    return',
  '  if line is full:',
  '    remove the last node of line, and its key from node',
  '  add (key, value) at the front, note it in node'
];

export default {
  slug: 'lru-cache',
  topic: 'stacks-queues',
  title: 'LRU Cache',
  summary: 'Build a store with room for a few pairs of key and value. `get(key)` returns the value, or $-1$ if the key is not there. `put(key, value)` stores a pair. If there is no room, the pair whose last use is longest ago is thrown out. Both calls count as a use, and both must take $O(1)$.',
  defaultInput: { room: 2, calls: [['put', 1, 10], ['put', 2, 20], ['get', 1], ['put', 3, 30], ['get', 2], ['put', 1, 15], ['get', 3], ['get', 1]] },
  extraInputs: [{ room: 1, calls: [['put', 1, 5], ['put', 2, 6], ['get', 1], ['get', 2]] }, { room: 2, calls: [['get', 7]] }],
  makeInput() {
    const room = 2 + Math.floor(Math.random() * 2);
    const key = () => 1 + Math.floor(Math.random() * (room + 2));
    const calls = [['put', key(), 10 + Math.floor(Math.random() * 80)]];
    while (calls.length < 8) calls.push(Math.random() < 0.55 ? ['put', key(), 10 + Math.floor(Math.random() * 80)] : ['get', key()]);
    return { room, calls: [...calls, ['get', key()]] };
  },
  expected({ room, calls }) {
    // note the time of the last use of each key
    const [value, used, out] = [{}, {}, []];
    calls.forEach(([name, k, v], time) => {
      if (name === 'get') {
        out.push(k in value ? value[k] : -1);
        if (k in value) used[k] = time;
        return;
      }
      if (!(k in value) && Object.keys(value).length === room) {
        const old = Object.keys(value).sort((x, y) => used[x] - used[y])[0];
        delete value[old];
      }
      value[k] = v;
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
    '    LRUCache mine(room);',
    '    map<int, pair<int, int>> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      int k = rand() % 7;',
    '      if (rand() % 2) {',
    '        int want = ref.count(k) ? ref[k].first : -1;',
    '        if (ref.count(k)) ref[k].second = i;',
    '        if (mine.get(k) != want) return 1;',
    '      } else {',
    '        int v = rand() % 100;',
    '        mine.put(k, v);',
    '        if (!ref.count(k) && (int)ref.size() == room) { auto old = ref.begin(); for (auto it = ref.begin(); it != ref.end(); ++it) if (it->second.second < old->second.second) old = it; ref.erase(old); }',
    '        ref[k] = {v, i};',
    '      }',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Your desk is small. When a new book needs room, which one goes back to the shelf? The one you have not touched for the longest time.',
    uses: [
      { title: 'Caches everywhere', detail: 'Browsers, databases and processors keep what was used lately close at hand, and most of them follow this rule or one like it.' },
      { title: 'Two structures, one job', detail: 'A map finds fast but knows no order. A list keeps the order but cannot find. Together they do both.' }
    ]
  },
  story: {
    title: 'A line and an address book',
    text: 'All pairs stand in a line, sorted by their last use, with the latest in front. If a pair is used, it steps out of the line and goes to the front. The last one in line is always the one to throw out. Stepping out is easy if each knows both neighbours, so the line is a doubly linked list. But how do you find a pair in the line? With an address book: a map from the key to its place in the line.'
  },
  guessFirst: {
    question: 'There is room for $2$. You put $A$, put $B$, get $A$, put $C$. Who is thrown out?',
    choices: ['$A$', '$B$', '$C$'],
    correctIndex: 1,
    explanation: 'The `get` made $A$ fresh again, so the last use of $B$ is longer ago.'
  },
  onlyOneNote: 'You could note a time with each pair and look for the oldest when room is needed. Then such a `put` takes a step for each pair.',
  approaches: [
    {
      id: 'list-and-map',
      name: 'A linked list and a map',
      wasteful: null,
      idea: 'Keep the pairs in a doubly linked list, the latest use in front. A map leads from each key to its node, so finding and moving take a fixed number of steps.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <list>',
        '#include <unordered_map>',
        '#include <utility>',
        'using namespace std;',
        '',
        'class LRUCache {',
        '    int room;',
        '    list<pair<int, int>> line;',
        '    unordered_map<int, list<pair<int, int>>::iterator> node;',
        'public:',
        '    LRUCache(int size) {',
        '        room = size;',
        '    }',
        '    int get(int key) {',
        '        if (!node.count(key)) {',
        '            return -1;',
        '        }',
        '        line.splice(line.begin(), line, node[key]);',
        '        return line.front().second;',
        '    }',
        '    void put(int key, int value) {',
        '        if (node.count(key)) {',
        '            node[key]->second = value;',
        '            line.splice(line.begin(), line, node[key]);',
        '            return;',
        '        }',
        '        if ((int)line.size() == room) {',
        '            node.erase(line.back().first);',
        '            line.pop_back();',
        '        }',
        '        line.push_front({key, value});',
        '        node[key] = line.begin();',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'In which order should the pairs be kept?',
          answer: 'By their last use, the latest in front.',
          choices: [
            { text: 'By their last use', why: 'Then the one to throw out is always at the end.', right: true },
            { text: 'By their key', why: 'The key says nothing about the time.' },
            { text: 'By when they were first stored', why: 'A later use must count too.' }
          ],
          code: ['keep the pairs in order of their last use; throw out from the end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Is a loop allowed?',
          answer: 'It is not. Both calls must take a fixed number of steps.',
          choices: [
            { text: 'None at all', why: 'So neither finding nor moving may need a walk.', right: true },
            { text: 'One to find the key', why: 'With many pairs that is slow.' },
            { text: 'One to find the oldest', why: 'It must stand at a known place.' }
          ],
          code: ['get(key): find the pair, move it to the front, return its value', 'put(key, value): store at the front, throw out the last if needed'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens at each use of a pair?',
          answer: 'It is moved to the front of the line.',
          choices: [
            { text: 'It goes to the front', why: 'It was used latest now.', right: true },
            { text: 'It moves up one place', why: 'It was used later than all others.' },
            { text: 'It stays', why: 'Then it could be thrown out right after its use.' }
          ],
          code: ['get(key):', '  move the pair to the front, return its value', 'put(key, value):', '  known key: new value, move to the front', '  new key: add at the front, throw out the last if there is no room'],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which two structures work together?',
          answer: 'A doubly linked list for the order, a map for finding.',
          choices: [
            { text: 'A doubly linked list and a map', why: 'The map leads straight to the node, and the node can step out by itself.', right: true },
            { text: 'An array and a counter', why: 'Moving to the front would shift many places.' },
            { text: 'Only a map', why: 'It does not know which one is oldest.' }
          ],
          code: [plan[0], plan[1], 'procedure get(key):', '  move node[key] to the front of line', '  return its value', 'procedure put(key, value):', '  known key: new value, move to the front', '  new key: add at the front, throw out the last if there is no room'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is somebody thrown out?',
          answer: 'Only when a new key comes and all room is taken.',
          choices: [
            { text: 'New key and no room', why: 'A known key needs no more room.', right: true },
            { text: 'At every `put`', why: 'Often there is still room.' },
            { text: 'At a `get` for an unknown key', why: 'Then nothing is stored.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[4], plan[5], ...plan.slice(6)],
          added: [6, 7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What must be done with the map when a pair is thrown out?',
          answer: 'Its key must be removed there too.',
          choices: [
            { text: 'Remove its key', why: 'Otherwise the map leads to a node that is gone.', right: true },
            { text: 'Nothing', why: 'A later `get` would follow a dead address.' },
            { text: 'Clear the whole map', why: 'The other pairs are still there.' }
          ],
          code: plan,
          added: [3]
        }
      ],
      generateSteps({ room, calls }) {
        const steps = [];
        let line = []; // [key, value], the latest use first
        const out = [];
        let asks = 0;
        const push = (c, o, lit = null, more = {}) => steps.push({ items: [], graph: { layout: 'list', nodes: line.map(([k, v]) => ({ id: `k${k}`, val: `${k}:${v}` })), edges: line.slice(1).flatMap(([k], i) => [{ from: `k${line[i][0]}`, to: `k${k}` }, { from: `k${k}`, to: `k${line[i][0]}`, tone: 'faded' }]), pointers: line.length ? { newest: `k${line[0][0]}`, ...(line.length > 1 ? { oldest: `k${line.at(-1)[0]}` } : {}) } : {}, active: lit !== null && line.some(([k]) => k === lit) ? [`k${lit}`] : [] }, trays: [tray('calls', calls.map(showCall), c >= 0 && c < calls.length ? [c] : []), tray('keys in the map', line.map(([k]) => k).sort((x, y) => x - y)), tray('returned', out)], vars: { room, ...more }, ...o });
        push(-1, { say: `There is room for ${room} ${room === 1 ? 'pair' : 'pairs'}. Nothing is stored yet.`, pseudoLine: [0, 1], cppLine: [6, 7, 8] });
        calls.forEach(([name, k, v], c) => {
          const at = line.findIndex(([x]) => x === k);
          if (name === 'get') {
            const o = { say: `get ${k}: is the key in the map?`, pseudoLine: [2, 3], cppLine: [13, 14] };
            if (asks < 2) {
              asks++;
              o.ask = ask(`get ${k} is called. What is returned?`, [at < 0 ? '-1' : `${line[at][1]}`, at < 0 ? `The key ${k} is not stored.` : 'The map finds it at once.', true], [at < 0 ? '0' : '-1', at < 0 ? '0 could be a real value, so -1 was agreed on.' : 'The key is stored.'], ...line.filter(([x]) => x !== k).map(([x, y]) => [`${y}`, `That belongs to the key ${x}.`]), [`${k}`, 'That is the key, not the value.'], ['nothing', 'A number is always returned.']);
            }
            push(c, o, k);
            if (at < 0) {
              out.push(-1);
              push(c, { say: `The key ${k} is not there. Return -1.`, pseudoLine: 3, cppLine: 15 });
              return;
            }
            const [pair] = line.splice(at, 1);
            line = [pair, ...line];
            out.push(pair[1]);
            push(c, { say: `Move ${k} to the front and return ${pair[1]}.`, pseudoLine: [4, 5], cppLine: [17, 18] }, k);
            return;
          }
          if (at >= 0) {
            line.splice(at, 1);
            line = [[k, v], ...line];
            push(c, { say: `put ${k}=${v}: the key is there already. Write the new value and move it to the front.`, pseudoLine: [6, 7, 8, 9], cppLine: [20, 21, 22, 23, 24] }, k);
            return;
          }
          if (line.length === room) {
            const old = line.at(-1)[0];
            const o = { say: `put ${k}=${v}: a new key, and there is no room.`, pseudoLine: [6, 10], cppLine: [20, 26] };
            if (asks < 4) {
              asks++;
              o.ask = ask(`${k} is new, and all room is taken. Which key is thrown out?`, [`${old}`, 'It stands at the end: its last use is longest ago.', true], ...(line.length > 1 ? [[`${line[0][0]}`, 'It was used last.']] : []), [`${k}`, 'The new one is to be stored.'], ['None', 'There is no room for one more.']);
            }
            push(c, o);
            line = line.slice(0, -1);
            push(c, { say: `Throw out ${old}, from the line and from the map.`, pseudoLine: 11, cppLine: [27, 28] });
          }
          line = [[k, v], ...line];
          push(c, { say: `Add ${k}=${v} at the front and note it in the map.`, pseudoLine: 12, cppLine: [30, 31] }, k);
        });
        push(calls.length, { say: `All calls are done. The gets returned ${out.join(', ')}.`, pseudoLine: [0, 1], cppLine: [7, 8], result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Not moving a pair to the front on `get`.',
    'Forgetting to remove the key from the map when a pair is thrown out.',
    'Throwing somebody out although the key is known already.'
  ],
  quiz: [
    {
      q: 'Why does the node itself also store the key, not only the value?',
      choices: [
        { text: 'When it is thrown out, its key must be found in the map', why: 'From the end of the line you only have the node.', right: true },
        { text: 'So that the line can be sorted by key', why: 'It is sorted by the last use.' },
        { text: 'It is not needed', why: 'Then the map entry could not be removed quickly.' }
      ]
    },
    {
      q: 'Why a doubly linked list?',
      choices: [
        { text: 'A node in the middle must be able to step out at once', why: 'For that it must know the node before it.', right: true },
        { text: 'It uses less memory', why: 'It uses more: two arrows per node.' },
        { text: 'It can be searched faster', why: 'The map does the searching.' }
      ]
    },
    {
      q: 'There is room for $2$. put $1$, put $2$, put $1$ again, put $3$. Which keys are stored?',
      choices: [
        { text: '$1$ and $3$', why: 'The second put of $1$ was a use, so $2$ had to go.', right: true },
        { text: '$2$ and $3$', why: '$1$ was used later than $2$.' },
        { text: '$1$ and $2$', why: '$3$ was just stored.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each call makes one look-up in the map and changes a few arrows.',
    space: '$O(c)$',
    spaceExplain: 'One node and one map entry for each of the $c$ places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/lru-cache',
    blog: null
  }
};
