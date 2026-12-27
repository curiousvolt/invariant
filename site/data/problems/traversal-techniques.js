// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });

const draw = (adj, extra) => ({
  layout: 'free',
  directed: false,
  nodes: adj.map((_, i) => ({ id: `v${i}`, val: i, ...spot(i, adj.length) })),
  edges: adj.flatMap((row, i) => row.filter((j) => j > i).map((j) => ({ from: `v${i}`, to: `v${j}` }))),
  ...extra
});

const names = (list) => (list.length ? list.join(', ') : 'none');

export default {
  slug: 'traversal-techniques',
  topic: 'graphs',
  title: 'Traversal Techniques',
  summary: 'A graph is a set of nodes joined by edges. `adj[v]` lists the neighbours of node $v$. Start at node $0$, visit every node you can get to, and return a list with $1$ for each visited node and $0$ for the others.',
  defaultInput: { adj: [[1, 2], [0, 3], [0, 3, 4], [1, 2], [2], [6], [5]] },
  extraInputs: [{ adj: [[]] }, { adj: [[], [2], [1]] }, { adj: [[1], [0, 2], [1, 3], [2]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const adj = Array.from({ length: n }, () => []);
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        if (Math.random() < 0.34) {
          adj[a].push(b);
          adj[b].push(a);
        }
      }
    }
    return { adj };
  },
  expected({ adj }) {
    const can = adj.map((_, i) => (i === 0 ? 1 : 0));
    for (let round = 0; round < adj.length; round++) {
      adj.forEach((row, v) => row.forEach((u) => { if (can[v]) can[u] = 1; }));
    }
    return can;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size();',
    '    vector<int> can(n, 0);',
    '    can[0] = 1;',
    '    for (int k = 0; k < n; ++k) for (int v = 0; v < n; ++v) if (can[v]) for (int u : g[v]) can[u] = 1;',
    '    return can;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{}}, {{}, {}}, {{1}, {0}}, {{1, 2}, {0, 2}, {0, 1}}, {{}, {2}, {1}}, {{1}, {0, 2}, {1, 3}, {2}}};',
    '  for (auto& g : fixed) if (reachable(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<vector<int>> g(n);',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % 6 == 0) { g[a].push_back(b); g[b].push_back(a); }',
    '    if (reachable(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Nearly every graph task begins with one of these two walks. They differ in a single point: which waiting node comes next.',
    uses: [
      { title: 'Who can hear the news', detail: 'People are nodes and friendships are edges. The walk finds everyone a message can reach by being passed on.' },
      { title: 'Crawling a site', detail: 'Pages are nodes and links are edges. Start at the first page and follow links, never opening a page twice.' }
    ]
  },
  story: {
    title: 'Ripples and mazes',
    text: 'Breadth-first search moves like a ripple in water: first everything one step away, then everything two steps away. Depth-first search moves like a person in a maze: follow one path until it ends, then go back to the last fork and try the next way. Both visit the same nodes. Only the order is different.'
  },
  guessFirst: {
    question: 'Three nodes are joined in a triangle. You walk from node to node and never write down where you have been. What happens?',
    choices: ['You visit each node once and stop', 'You miss one of the nodes', 'You may walk round in circles for ever'],
    correctIndex: 2,
    explanation: 'A graph can lead back to where you came from. A tree has a clear way down, a graph does not. So every walk needs a mark for "already seen".'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'bfs',
      name: 'Breadth first',
      wasteful: null,
      idea: 'Keep a waiting line. Take the node at the front, and put its unseen neighbours at the back. Mark a node as soon as it joins the line. This is BFS, breadth-first search.',
      hasCallStack: false,
      pseudo: [
        'n = length of adj',
        'seen = array of size n filled with 0',
        'line = [0]',
        'seen[0] = 1',
        'head = 0',
        'while head < length of line:',
        '  node = line[head]',
        '  head = head + 1',
        '  for each u in adj[node]:',
        '    if seen[u] == 0:',
        '      seen[u] = 1',
        '      append u to line',
        'return seen'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> reachable(vector<vector<int>> adj) {',
        '    int n = static_cast<int>(adj.size());',
        '    vector<int> seen(n, 0);',
        '    vector<int> line = {0};',
        '    seen[0] = 1;',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        int node = line[head];',
        '        head++;',
        '        for (int u : adj[node]) {',
        '            if (seen[u] == 0) {',
        '                seen[u] = 1;',
        '                line.push_back(u);',
        '            }',
        '        }',
        '    }',
        '    return seen;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You stand at one house in a village and want to knock at every house you can walk to, nearest ones first. How do you keep track?',
          answer: 'Keep a list of houses to visit. At each house, write its new neighbours at the end of the list.',
          choices: [
            { text: 'Keep a list, and add new neighbours at its end', why: 'Those found first are nearest, and they are visited first.', right: true },
            { text: 'Walk to a random neighbour each time', why: 'You may go back and forth and never reach some houses.' },
            { text: 'Visit only the houses next to the first one', why: 'Houses further away can be reached as well.' }
          ],
          code: ['visit the start; keep a waiting line of nodes found but not yet visited'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do again and again until the line is used up?',
          answer: 'Take the node at the front and look at its neighbours.',
          choices: [
            { text: 'Take the front node and look at its neighbours', why: 'Every node in the line gets its turn once.', right: true },
            { text: 'Take the front node and look at all nodes', why: 'Only its neighbours can be reached directly. They are listed in `adj`.' },
            { text: 'Take the node added last', why: 'Then nodes far away would come before near ones.' }
          ],
          code: ['line = [0]', 'while the line has a waiting node:', '  node = the front of the line', '  for each u in adj[node]:', '    look at u'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are at node $2$ and find neighbour $4$, which nobody has seen yet. What do you do with it?',
          answer: 'Put it at the end of the line. Its turn comes after those already waiting.',
          choices: [
            { text: 'Put it at the end of the line', why: 'Nodes that were found earlier go first.', right: true },
            { text: 'Go to it at once', why: 'That is depth-first search.' },
            { text: 'Put it at the front of the line', why: 'It would jump ahead of nodes that are nearer.' }
          ],
          code: ['line = [0]', 'while the line has a waiting node:', '  node = the front of the line', '  for each u in adj[node]:', '    if u is new:', '      append u to line'],
          added: [4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why keep a position `head` and not delete the front of the list?',
          answer: 'Deleting the first item of a list moves all the others. Moving `head` one step costs nothing.',
          choices: [
            { text: 'Deleting the first item shifts all the others', why: '`head` just says where the waiting part begins. A C++ `queue` does the same job.', right: true },
            { text: 'The deleted node would be visited again', why: 'The `seen` marks prevent that.' },
            { text: 'The list must not change its length', why: 'It grows whenever a new node is found.' }
          ],
          code: ['n = length of adj', 'seen = array of size n filled with 0', 'line = [0]', 'head = 0', 'while head < length of line:', '  node = line[head]', '  head = head + 1', '  for each u in adj[node]:', '    if u is new:', '      append u to line'],
          added: [0, 1, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Do you mark a node when it joins the line, or later when its turn comes?',
          answer: 'When it joins. Otherwise two of its neighbours could both put it in the line.',
          choices: [
            { text: 'When it joins the line', why: 'From then on nobody else adds it again.', right: true },
            { text: 'When its turn comes', why: 'Until then, each of its neighbours may add another copy.' },
            { text: 'After the whole walk', why: 'In a graph with a cycle, the walk would never end.' }
          ],
          code: ['n = length of adj', 'seen = array of size n filled with 0', 'line = [0]', 'head = 0', 'while head < length of line:', '  node = line[head]', '  head = head + 1', '  for each u in adj[node]:', '    if seen[u] == 0:', '      seen[u] = 1', '      append u to line'],
          added: [8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Node $0$ is put into the line before the loop. What else must be done for it?',
          answer: 'Mark it as seen. Otherwise its first neighbour would add it again.',
          choices: [
            { text: 'Mark it as seen', why: 'Its neighbours have an edge back to it.', right: true },
            { text: 'Look at its neighbours before the loop', why: 'The first turn of the loop does that.' },
            { text: 'Nothing, the loop does the rest', why: 'The loop marks only neighbours, so $0$ would come back into the line.' }
          ],
          code: ['n = length of adj', 'seen = array of size n filled with 0', 'line = [0]', 'seen[0] = 1', 'head = 0', 'while head < length of line:', '  node = line[head]', '  head = head + 1', '  for each u in adj[node]:', '    if seen[u] == 0:', '      seen[u] = 1', '      append u to line', 'return seen'],
          added: [3, 12]
        }
      ],
      generateSteps({ adj }) {
        const n = adj.length;
        const seen = Array(n).fill(0);
        const line = [0];
        seen[0] = 1;
        let head = 0;
        let asks = 0;
        const steps = [];
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(adj, { active: active.map((i) => `v${i}`), done: line.slice(0, head).filter((v) => !active.includes(v)).map((i) => `v${i}`), found: found.map((i) => `v${i}`) }),
          trays: [{ label: 'waiting', items: line.slice(head).map((v) => ({ id: `w${v}`, val: v })), active: [] }, { label: 'visited', items: line.slice(0, head).map((v) => ({ id: `d${v}`, val: v })), active: [] }],
          ...o
        });
        push({ say: 'Start at node 0. Mark it and put it into the line.', vars: { head }, pseudoLine: [2, 3, 4], cppLine: [6, 7, 8] }, [], [0]);
        while (head < line.length) {
          const node = line[head++];
          const fresh = adj[node].filter((u) => !seen[u]);
          if (asks < 3 && adj[node].length) {
            asks++;
            const old = adj[node].filter((u) => seen[u]);
            const right = names(fresh);
            const all = names(adj[node]);
            const wrongA = fresh.length ? (old.length ? all : 'none') : all;
            const wrongB = [names(old), 'every node that is not seen', '0'].find((t) => t !== right && t !== wrongA);
            const why = (t) => (t === all ? 'Some of these are already seen, and a node joins only once.' : t === 'none' ? 'It has a neighbour that nobody has seen.' : t === 'every node that is not seen' ? 'Only neighbours of this node can be added now.' : 'A node that is already seen does not join again.');
            push({
              say: `Take ${node} from the front. Its neighbours are ${all}.`,
              ask: { q: `Node ${node} has the neighbours ${all}. Which nodes join the line now?`, choices: [
                { text: right, why: fresh.length ? `Not yet seen: ${right}.` : 'All its neighbours have been seen already.', right: true },
                { text: wrongA, why: why(wrongA) },
                { text: wrongB, why: why(wrongB) }
              ] },
              vars: { node, head }, pseudoLine: [6, 7, 8], cppLine: [10, 11, 12]
            }, [node]);
          }
          fresh.forEach((u) => { seen[u] = 1; line.push(u); });
          push({
            say: fresh.length ? `From ${node} you find ${names(fresh)}. Mark ${fresh.length > 1 ? 'them and put them' : 'it and put it'} at the back.` : `${node} has no unseen neighbour, so nothing is added.`,
            vars: { node, head }, pseudoLine: fresh.length ? [8, 9, 10, 11] : [8, 9], cppLine: fresh.length ? [12, 13, 14, 15] : [12, 13]
          }, [node], fresh);
        }
        const missed = seen.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
        push({ say: `The line is used up. Order of visits: ${line.join(', ')}.${missed.length ? ` Not reached: ${missed.join(', ')}.` : ''}`, vars: { head }, pseudoLine: 12, cppLine: 19, result: [...seen] });
        return steps;
      }
    },
    {
      id: 'dfs',
      name: 'Depth first',
      wasteful: 'Breadth first wastes nothing, but it needs a waiting line of its own. Here the pile of unfinished calls does that job, and the code is shorter.',
      idea: 'Mark the node, then go into its first unseen neighbour at once and finish everything behind it before trying the next neighbour. This is DFS, depth-first search.',
      hasCallStack: true,
      pseudo: [
        'procedure visit(node, adj, seen):',
        '  seen[node] = 1',
        '  for each u in adj[node]:',
        '    if seen[u] == 0:',
        '      visit(u, adj, seen)',
        'procedure reachable(adj):',
        '  n = length of adj',
        '  seen = array of size n filled with 0',
        '  visit(0, adj, seen)',
        '  return seen'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void visit(int node, vector<vector<int>>& adj, vector<int>& seen) {',
        '    seen[node] = 1;',
        '    for (int u : adj[node]) {',
        '        if (seen[u] == 0) {',
        '            visit(u, adj, seen);',
        '        }',
        '    }',
        '}',
        '',
        'vector<int> reachable(vector<vector<int>> adj) {',
        '    int n = static_cast<int>(adj.size());',
        '    vector<int> seen(n, 0);',
        '    visit(0, adj, seen);',
        '    return seen;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You are in a maze with chalk in your hand. You come to a fork. What is a plan that finds every room?',
          answer: 'Mark the room, take the first unmarked way and follow it to its end. Then come back and try the next way.',
          choices: [
            { text: 'Mark the room, follow one way to its end, then come back for the others', why: 'Every way out of every room is tried in the end.', right: true },
            { text: 'Follow one way and never come back', why: 'The other ways at each fork would be lost.' },
            { text: 'Always turn round after one room', why: 'You would never see rooms further away.' }
          ],
          code: ['mark this node, then explore each unmarked neighbour completely'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You have a rule for visiting one node. How do you visit its neighbour?',
          answer: 'With the same rule. The procedure calls itself with the neighbour as the new node.',
          choices: [
            { text: 'Use the same rule on the neighbour', why: 'From the neighbour the task looks just the same.', right: true },
            { text: 'Write a second rule for neighbours', why: 'Then neighbours of neighbours would need a third one.' },
            { text: 'Only mark the neighbour', why: 'What lies behind it would never be found.' }
          ],
          code: ['procedure visit(node):', '  mark node', '  for each u in adj[node]:', '    visit(u)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Node $0$ has the neighbours $1$ and $2$. You go into $1$. When does $2$ get its turn?',
          answer: 'After everything that can be reached from $1$ is finished, if $2$ is still unseen by then.',
          choices: [
            { text: 'After everything behind $1$ is finished', why: 'The call for $1$ must return before the loop goes on.', right: true },
            { text: 'Right after $1$ has been marked', why: 'That would be breadth first.' },
            { text: 'At the same time as $1$', why: 'Calls run one after the other.' }
          ],
          code: ['procedure visit(node, adj):', '  mark node', '  for each u in adj[node]:', '    visit(u, adj)'],
          added: [0, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where is it stored that $0$ still has to try its neighbour $2$?',
          answer: 'In the unfinished call for $0$. The calls lie in a pile, the call stack.',
          choices: [
            { text: 'In the unfinished call for $0$', why: 'It stopped in the middle of its loop and goes on from there.', right: true },
            { text: 'In the list `seen`', why: '`seen` only says which nodes have been reached.' },
            { text: 'Nowhere, so $2$ may be forgotten', why: 'The computer remembers every unfinished call.' }
          ],
          code: ['procedure visit(node, adj, seen):', '  seen[node] = 1', '  for each u in adj[node]:', '    visit(u, adj, seen)', 'procedure reachable(adj):', '  n = length of adj', '  seen = array of size n filled with 0'],
          added: [0, 1, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'You are at $1$ and came from $0$. $0$ is also a neighbour of $1$. What keeps you from going back into it?',
          answer: 'The mark: `seen[0]` is already $1$, so it is not visited again.',
          choices: [
            { text: 'It is marked as seen', why: 'Only unseen neighbours are visited.', right: true },
            { text: 'It has a smaller number', why: 'Numbers are only names. An unseen node with a smaller number must still be visited.' },
            { text: 'It is the first node', why: 'The same could happen with any other node.' }
          ],
          code: ['procedure visit(node, adj, seen):', '  seen[node] = 1', '  for each u in adj[node]:', '    if seen[u] == 0:', '      visit(u, adj, seen)', 'procedure reachable(adj):', '  n = length of adj', '  seen = array of size n filled with 0'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A graph is one long chain of $1{,}000{,}000$ nodes. What can go wrong with this code?',
          answer: 'A million calls would be open at once, and the pile of calls can run out of room. Breadth first has no such trouble.',
          choices: [
            { text: 'The pile of open calls gets too deep', why: 'Each node waits for the next one, so none can finish before the end.', right: true },
            { text: 'Nodes are visited twice', why: 'The marks prevent that in every graph.' },
            { text: 'The answer is wrong', why: 'The plan is right. Only the depth is a problem.' }
          ],
          code: ['procedure visit(node, adj, seen):', '  seen[node] = 1', '  for each u in adj[node]:', '    if seen[u] == 0:', '      visit(u, adj, seen)', 'procedure reachable(adj):', '  n = length of adj', '  seen = array of size n filled with 0', '  visit(0, adj, seen)', '  return seen'],
          added: [8, 9]
        }
      ],
      generateSteps({ adj }) {
        const n = adj.length;
        const seen = Array(n).fill(0);
        const order = [];
        const closed = [];
        const stack = [];
        let asks = 0;
        const steps = [];
        const push = (o, active = []) => steps.push({
          items: [],
          graph: draw(adj, { active: active.map((i) => `v${i}`), done: closed.map((i) => `v${i}`), found: order.filter((v) => !closed.includes(v) && !active.includes(v)).map((i) => `v${i}`) }),
          trays: [{ label: 'order of visits', items: order.map((v) => ({ id: `o${v}`, val: v })), active: [] }],
          callStack: stack.map((v) => `visit(${v})`),
          ...o
        });
        push({ say: 'Start with nothing marked, and visit node 0.', vars: { n }, pseudoLine: [6, 7, 8], cppLine: [13, 14, 15] });
        const visit = (node) => {
          seen[node] = 1;
          order.push(node);
          stack.push(node);
          push({ say: `Mark ${node}. Its neighbours are ${names(adj[node])}.`, vars: { node }, pseudoLine: [0, 1], cppLine: [3, 4] }, [node]);
          for (const u of adj[node]) {
            const isNew = !seen[u];
            if (asks < 4 && (isNew ? asks < 2 : true)) {
              asks++;
              push({
                say: `At ${node}, the next neighbour is ${u}.`,
                ask: { q: `You are at ${node} and look at its neighbour ${u}. Marked so far: ${order.join(', ')}. What do you do?`, choices: [
                  { text: `Go into ${u} now`, why: isNew ? `${u} is not marked, and depth first goes in at once.` : `${u} is already marked.`, right: isNew },
                  { text: `Leave ${u} out`, why: isNew ? `${u} has not been visited yet.` : `${u} is already marked, so there is nothing to do.`, right: !isNew },
                  { text: `Note ${u} for later and go on`, why: 'That is what breadth first does with a new node.' }
                ] },
                vars: { node, u }, pseudoLine: [2, 3], cppLine: [5, 6]
              }, [node]);
            }
            if (isNew) {
              push({ say: `${u} is new. Go into it before anything else.`, vars: { node, u }, pseudoLine: [3, 4], cppLine: [6, 7] }, [node]);
              visit(u);
            }
          }
          stack.pop();
          closed.push(node);
          push({ say: stack.length ? `${node} has no unseen neighbour left. Go back to ${stack[stack.length - 1]}.` : `${node} has no unseen neighbour left. The first call is finished.`, vars: { node }, pseudoLine: 2, cppLine: [5, 10] });
        };
        visit(0);
        const missed = seen.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
        push({ say: `Order of visits: ${order.join(', ')}.${missed.length ? ` Not reached: ${missed.join(', ')}.` : ''}`, vars: { n }, pseudoLine: 9, cppLine: 16, result: [...seen] });
        return steps;
      }
    }
  ],
  slips: [
    'Marking a node when it leaves the line and not when it joins. The same node can then wait there several times.',
    'Forgetting to mark the start.',
    'Assuming that everything can be reached from node $0$. A graph may fall into separate pieces.'
  ],
  quiz: [
    {
      q: 'The edges are 0-1, 0-2 and 1-3. Neighbours are listed from small to large. In which order does breadth first visit the nodes from 0?',
      choices: [
        { text: '0, 1, 2, 3', why: 'Both nodes one step away come before 3, which is two steps away.', right: true },
        { text: '0, 1, 3, 2', why: 'That is depth first: it follows 1 to its end.' },
        { text: '0, 2, 1, 3', why: '1 is listed before 2 among the neighbours of 0.' }
      ]
    },
    {
      q: 'You want the fewest steps from 0 to some node. Which walk gives it directly?',
      choices: [
        { text: 'Breadth first', why: 'It reaches all nodes at distance 1 before any at distance 2, and so on.', right: true },
        { text: 'Depth first', why: 'It may reach a near node by a long detour.' },
        { text: 'Both of them', why: 'They reach the same nodes, but not by the same paths.' }
      ]
    },
    {
      q: 'The graph has $n$ nodes and nobody marks visited nodes. For which graphs does the walk still end?',
      choices: [
        { text: 'Only if there are no edges to walk back along', why: 'With one edge between 0 and 1, you go from 0 to 1 and back to 0 without end.', right: true },
        { text: 'For every graph with fewer than $n$ edges', why: 'A single edge is already enough to go back and forth.' },
        { text: 'For every graph without a triangle', why: 'Two joined nodes are enough for an endless walk.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'With $n$ nodes and $m$ edges, each node is visited once and each edge is looked at from both ends.',
    space: '$O(n)$',
    spaceExplain: 'The marks and the waiting line, or the pile of calls, hold at most $n$ nodes.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/traversal-techniques',
    blog: null
  }
};
