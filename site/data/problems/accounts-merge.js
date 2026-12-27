export default {
  slug: 'accounts-merge',
  topic: 'graphs',
  title: 'Accounts merge',
  summary: 'Each account is a list: first a name, then at least one e-mail address. Two accounts belong to the same person if they share an address. Different people may have the same name. Merge the accounts of each person into one: the name, then all addresses in sorted order.',
  defaultInput: { accounts: [['Ann', 'a1', 'a2'], ['Bob', 'b1'], ['Ann', 'a3', 'a4'], ['Ann', 'a2', 'a3'], ['Ann', 'a9']] },
  extraInputs: [{ accounts: [['Ann', 'a1']] }, { accounts: [['Ann', 'a1'], ['Ann', 'a1']] }, { accounts: [['Bob', 'b2', 'b1', 'b2']] }],
  makeInput() {
    const names = ['Ann', 'Bob'];
    return {
      accounts: Array.from({ length: 4 + Math.floor(Math.random() * 2) }, () => {
        const who = Math.floor(Math.random() * 2);
        const mails = Array.from({ length: 1 + Math.floor(Math.random() * 2) }, () => `${'ab'[who]}${1 + Math.floor(Math.random() * 6)}`);
        return [names[who], ...new Set(mails)];
      })
    };
  },
  expected({ accounts }) {
    // keep joining sets of addresses that overlap
    const groups = accounts.map(([name, ...mails]) => ({ name, mails: new Set(mails) }));
    for (let again = true; again; ) {
      again = false;
      for (let i = 0; i < groups.length && !again; i++) {
        for (let j = i + 1; j < groups.length && !again; j++) {
          if ([...groups[j].mails].some((m) => groups[i].mails.has(m))) {
            groups[j].mails.forEach((m) => groups[i].mails.add(m));
            groups.splice(j, 1);
            again = true;
          }
        }
      }
    }
    return groups.map((g) => [g.name, ...[...g.mails].sort()]);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<vector<string>>& a) {',
    '    int n = a.size();',
    '    vector<int> low(n);',
    '    for (int i = 0; i < n; ++i) low[i] = i;',
    '    for (int k = 0; k < n; ++k) for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j)',
    '      for (int x = 1; x < (int)a[i].size(); ++x) for (int y = 1; y < (int)a[j].size(); ++y) if (a[i][x] == a[j][y]) low[i] = min(low[i], low[j]);',
    '    vector<vector<string>> out;',
    '    for (int g = 0; g < n; ++g) {',
    '      set<string> s;',
    '      for (int i = 0; i < n; ++i) if (low[i] == g) s.insert(a[i].begin() + 1, a[i].end());',
    '      if (s.empty()) continue;',
    '      out.push_back({a[g][0]});',
    '      out.back().insert(out.back().end(), s.begin(), s.end());',
    '    }',
    '    return out;',
    '  };',
    '  vector<vector<vector<string>>> fixed = {{{"Ann", "a"}}, {{"Ann", "a"}, {"Ann", "b"}, {"Ann", "b", "a"}}, {{"Bob", "x", "y"}, {"Bob", "z"}, {"Bob", "y", "w"}}};',
    '  for (auto& a : fixed) if (mergeAccounts(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<vector<string>> a(1 + rand() % 7);',
    '    for (auto& x : a) {',
    '      int who = rand() % 2, k = 1 + rand() % 3;',
    '      x = {who ? "Ann" : "Bob"};',
    '      while (k--) x.push_back(string(1, who ? \'a\' : \'b\') + to_string(rand() % 12));',
    '    }',
    '    if (mergeAccounts(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Nobody hands you a graph here. You have to see it: accounts are the nodes, and a shared address is an edge.',
    uses: [
      { title: 'One customer, many entries', detail: 'A shop has several entries for the same person. A shared phone number or address shows which belong together.' },
      { title: 'Finding double records', detail: 'Hospitals and libraries clean their lists in the same way before they count anything.' }
    ]
  },
  story: {
    title: 'The address book does the matching',
    text: 'Comparing every account with every other is slow. Keep an address book: for each address, note the first account it was seen in. When an address turns up a second time, the book tells you at once which two accounts belong together. Join them in a disjoint set. Chains need no extra care: if $A$ joins $B$ and $B$ joins $C$, all three have one leader.'
  },
  guessFirst: {
    question: 'Account $0$ has the addresses x and y, account $1$ has z, and account $2$ has y and z. How many people are there?',
    choices: ['$3$', '$1$', '$2$'],
    correctIndex: 1,
    explanation: 'Account $2$ shares y with account $0$ and z with account $1$. So all three belong to one person, though accounts $0$ and $1$ have nothing in common.'
  },
  onlyOneNote: 'You could also walk through the graph of addresses depth first. The work is about the same. With a disjoint set you never have to build that graph.',
  approaches: [
    {
      id: 'address-book',
      name: 'Address book and disjoint set',
      wasteful: null,
      idea: 'Note for each address the first account that has it. If an address comes again, join the two accounts. In the end collect all addresses under the leader of their account and sort them.',
      hasCallStack: false,
      pseudo: [
        'procedure leader(parent, x):',
        '  while parent[x] != x:',
        '    parent[x] = parent[parent[x]]',
        '    x = parent[x]',
        '  return x',
        'procedure mergeAccounts(accounts):',
        '  n = length of accounts',
        '  parent = empty list',
        '  for i from 0 to n - 1:',
        '    append i to parent',
        '  owner = empty map',
        '  for i from 0 to n - 1:',
        '    for j from 1 to length of accounts[i] - 1:',
        '      mail = accounts[i][j]',
        '      if mail is in owner:',
        '        a = leader(parent, owner[mail])',
        '        b = leader(parent, i)',
        '        low = min(a, b)',
        '        high = max(a, b)',
        '        parent[high] = low',
        '      else:',
        '        owner[mail] = i',
        '  mails = array of size n filled with empty list',
        '  for each (mail, i) in owner:',
        '    a = leader(parent, i)',
        '    append mail to mails[a]',
        '  answer = empty list',
        '  for i from 0 to n - 1:',
        '    if length of mails[i] > 0:',
        '      sort mails[i]',
        '      person = [accounts[i][0]]',
        '      for each mail in mails[i]:',
        '        append mail to person',
        '      append person to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <string>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int leader(vector<int>& parent, int x) {',
        '    while (parent[x] != x) {',
        '        parent[x] = parent[parent[x]];',
        '        x = parent[x];',
        '    }',
        '    return x;',
        '}',
        '',
        'vector<vector<string>> mergeAccounts(vector<vector<string>> accounts) {',
        '    int n = static_cast<int>(accounts.size());',
        '    vector<int> parent;',
        '    for (int i = 0; i < n; ++i) {',
        '        parent.push_back(i);',
        '    }',
        '    unordered_map<string, int> owner;',
        '    for (int i = 0; i < n; ++i) {',
        '        for (int j = 1; j < static_cast<int>(accounts[i].size()); ++j) {',
        '            string mail = accounts[i][j];',
        '            if (owner.count(mail)) {',
        '                int a = leader(parent, owner[mail]);',
        '                int b = leader(parent, i);',
        '                int low = min(a, b);',
        '                int high = max(a, b);',
        '                parent[high] = low;',
        '            } else {',
        '                owner[mail] = i;',
        '            }',
        '        }',
        '    }',
        '    vector<vector<string>> mails(n, vector<string>());',
        '    for (auto& [mail, i] : owner) {',
        '        int a = leader(parent, i);',
        '        mails[a].push_back(mail);',
        '    }',
        '    vector<vector<string>> answer;',
        '    for (int i = 0; i < n; ++i) {',
        '        if (mails[i].size() > 0) {',
        '            sort(mails[i].begin(), mails[i].end());',
        '            vector<string> person = {accounts[i][0]};',
        '            for (auto& mail : mails[i]) {',
        '                person.push_back(mail);',
        '            }',
        '            answer.push_back(person);',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You find two contact cards, both named Ann. When are you sure that they belong to the same person?',
          answer: 'If they share an address, directly or through other cards.',
          choices: [
            { text: 'When a chain of shared addresses joins them', why: 'Each shared address proves one link of the chain.', right: true },
            { text: 'When the names are equal', why: 'Many people are called Ann.' },
            { text: 'Only when all their addresses are equal', why: 'One shared address is enough.' }
          ],
          code: ['join accounts that share an address; then list each group'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you go through to find the shared addresses?',
          answer: 'Every address of every account, once.',
          choices: [
            { text: 'Every address of every account', why: 'Each one is either new or known from an earlier account.', right: true },
            { text: 'Every pair of accounts', why: 'That is right too, but far slower.' },
            { text: 'Every name', why: 'Names prove nothing.' }
          ],
          code: ['for i from 0 to n - 1:', '  for each mail of accounts[i]:', '    if some earlier account has mail: join the two accounts', 'list each group'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The address "a2" comes up in account $3$, and you have seen it in account $0$. What do you do?',
          answer: 'Join the groups of accounts $0$ and $3$.',
          choices: [
            { text: 'Join the groups of accounts $0$ and $3$', why: 'They belong to the same person.', right: true },
            { text: 'Copy all addresses of $3$ into $0$', why: 'If $3$ later turns out to share with $5$, you would copy again and again.' },
            { text: 'Delete "a2" from account $3$', why: 'Then the link between the two would be lost.' }
          ],
          code: ['for i from 0 to n - 1:', '  for each mail of accounts[i]:', '    if mail is in owner:', '      join the groups of owner[mail] and i', '    else:', '      owner[mail] = i', 'list each group'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep so that "seen before?" takes one look?',
          answer: 'A map from each address to the first account that has it.',
          choices: [
            { text: 'A map from address to account', why: 'It answers "seen?" and "where?" together.', right: true },
            { text: 'A sorted list of all accounts', why: 'Sorting accounts does not bring equal addresses together.' },
            { text: 'A set of all addresses', why: 'It answers "seen?", but not in which account.' }
          ],
          code: ['parent = [0, 1, ..., n - 1]', 'owner = empty map', 'for i from 0 to n - 1:', '  for each mail of accounts[i]:', '    if mail is in owner:', '      a = leader(parent, owner[mail])', '      b = leader(parent, i)', '      let the smaller of a and b lead the other', '    else:', '      owner[mail] = i', 'list each group'],
          added: [0, 1, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'All accounts are joined. Under which number do you collect the address "a4", first seen in account $2$?',
          answer: 'Under the leader of account $2$. All accounts of the same person share it.',
          choices: [
            { text: 'Under the leader of account $2$', why: 'So all addresses of one person end up in one list.', right: true },
            { text: 'Under account $2$', why: 'If $2$ is not the leader, the person would be split into several lists.' },
            { text: 'Under the name', why: 'Two different people called Ann would be mixed up.' }
          ],
          code: ['parent and owner as before, with all accounts joined', 'mails = array of size n filled with empty list', 'for each (mail, i) in owner:', '  a = leader(parent, i)', '  append mail to mails[a]', 'list each group'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After collecting, some entries of `mails` are empty. What are they?',
          answer: 'Accounts that follow another one. Their addresses are listed under their leader, so leave them out.',
          choices: [
            { text: 'Accounts that were merged into others', why: 'Only leaders have a list, and each stands for one person.', right: true },
            { text: 'Mistakes in the input', why: 'Every account has at least one address.' },
            { text: 'People without an address', why: 'Their addresses are in another list.' }
          ],
          code: ['procedure leader(parent, x):', '  while parent[x] != x:', '    parent[x] = parent[parent[x]]', '    x = parent[x]', '  return x', 'procedure mergeAccounts(accounts):', '  n = length of accounts', '  parent = empty list', '  for i from 0 to n - 1:', '    append i to parent', '  owner = empty map', '  for i from 0 to n - 1:', '    for j from 1 to length of accounts[i] - 1:', '      mail = accounts[i][j]', '      if mail is in owner:', '        a = leader(parent, owner[mail])', '        b = leader(parent, i)', '        low = min(a, b)', '        high = max(a, b)', '        parent[high] = low', '      else:', '        owner[mail] = i', '  mails = array of size n filled with empty list', '  for each (mail, i) in owner:', '    a = leader(parent, i)', '    append mail to mails[a]', '  answer = empty list', '  for i from 0 to n - 1:', '    if length of mails[i] > 0:', '      sort mails[i]', '      person = [accounts[i][0]]', '      for each mail in mails[i]:', '        append mail to person', '      append person to answer', '  return answer'],
          added: [26, 27, 28, 29, 30, 31, 32, 33, 34]
        }
      ],
      generateSteps({ accounts }) {
        const n = accounts.length;
        const parent = Array.from({ length: n }, (_, i) => i);
        const lead = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
        const owner = new Map();
        const answer = [];
        const steps = [];
        let mails = null;
        let asks = 0;
        const push = (o, active = []) => steps.push({
          items: [],
          graph: {
            layout: 'tree',
            directed: false,
            nodes: parent.map((_, i) => ({ id: `v${i}`, val: i, tag: accounts[i][0] })),
            edges: parent.map((p, i) => ({ from: `v${p}`, to: `v${i}` })).filter((e) => e.from !== e.to),
            active: active.map((i) => `v${i}`)
          },
          trays: [
            { label: 'owner', items: [...owner].map(([m, i]) => ({ id: `o${m}`, val: `${m}: ${i}` })), active: [] },
            ...(mails ? [{ label: 'answer', items: answer.map((p, i) => ({ id: `p${i}`, val: p.join(' ') })), active: [] }] : [])
          ],
          ...o
        });
        push({ say: `${n} account${n === 1 ? '' : 's'}, each on its own. The address book is empty.`, vars: { n }, pseudoLine: [6, 7, 8, 9, 10], cppLine: [15, 16, 17, 18, 20] });
        accounts.forEach((acc, i) => {
          for (const mail of acc.slice(1)) {
            if (!owner.has(mail)) {
              owner.set(mail, i);
              push({ say: `Account ${i} (${acc[0]}) has ${mail}, which is new. Note account ${i} for it.`, vars: { i, mail }, pseudoLine: [13, 20, 21], cppLine: [23, 30, 31] }, [i]);
              continue;
            }
            const o = owner.get(mail);
            const [a, b] = [lead(o), lead(i)];
            const [low, high] = [Math.min(a, b), Math.max(a, b)];
            if (asks < 3 && a !== b) {
              asks++;
              push({
                say: `Account ${i} (${acc[0]}) has ${mail}. The address book knows it already.`,
                ask: { q: `${mail} is in account ${i}, and the address book says ${mail}: ${o}. What does that tell you?`, choices: [
                  { text: `Accounts ${o} and ${i} belong to one person`, why: 'They share an address.', right: true },
                  { text: `Account ${i} is an exact copy of ${o}`, why: 'It may have other addresses that are new.' },
                  { text: `All accounts named ${acc[0]} belong to one person`, why: 'Only accounts linked by addresses do.' }
                ] },
                vars: { i, mail }, pseudoLine: [13, 14], cppLine: [23, 24]
              }, [o, i]);
            }
            parent[high] = low;
            push({ say: a === b ? `Accounts ${o} and ${i} are in one group already.` : `Join them: ${high} now follows ${low}.`, vars: { i, mail, low, high }, pseudoLine: [15, 16, 17, 18, 19], cppLine: [25, 26, 27, 28, 29] }, [o, i]);
          }
        });
        mails = Array.from({ length: n }, () => []);
        for (const [m, i] of owner) mails[lead(i)].push(m);
        push({ say: 'All accounts are joined. Collect every address under the leader of its account.', vars: { n }, pseudoLine: [22, 23, 24, 25], cppLine: [35, 36, 37, 38] });
        mails.forEach((list, i) => {
          if (!list.length) return;
          list.sort();
          answer.push([accounts[i][0], ...list]);
          push({ say: `Leader ${i} stands for one ${accounts[i][0]} with ${list.length} address${list.length === 1 ? '' : 'es'}.`, vars: { i }, pseudoLine: [28, 29, 30, 31, 32, 33], cppLine: [42, 43, 44, 45, 46, 48] }, [i]);
        });
        push({ say: `${n} accounts belong to ${answer.length} ${answer.length === 1 ? 'person' : 'people'}.`, vars: { n }, pseudoLine: 34, cppLine: 51, result: answer.map((p) => [...p]) });
        return steps;
      }
    }
  ],
  slips: [
    'Merging accounts because the names are equal.',
    'Merging only accounts that share an address directly, and missing chains.',
    'Collecting under the account number and not under the leader.'
  ],
  quiz: [
    {
      q: 'Two accounts have different names but share an address. What does this code do?',
      choices: [
        { text: 'It joins them, and the name of the leader is used', why: 'The code never compares names. The task promises that one person always has one name.', right: true },
        { text: 'It keeps them apart', why: 'Names are not looked at when joining.' },
        { text: 'It stops with an error', why: 'Nothing in the code checks the names.' }
      ]
    },
    {
      q: 'An account lists the same address twice. What happens?',
      choices: [
        { text: 'It is joined with itself, which changes nothing', why: 'Both leaders are the same, and the map holds the address once.', right: true },
        { text: 'The address appears twice in the answer', why: 'The answer is collected from the map, where each address stands once.' },
        { text: 'The account is lost', why: 'It stays its own leader.' }
      ]
    },
    {
      q: 'Why does the smaller number always lead here?',
      choices: [
        { text: 'So that people come out in the order of their first account', why: 'It fixes the order of the answer. Joining by size would work too.', right: true },
        { text: 'Otherwise the groups would be wrong', why: 'Any leader gives the right groups.' },
        { text: 'It is always the fastest way', why: 'Joining by size keeps the ways shorter.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\log m)$ on average',
    timeExplain: 'For $m$ addresses in all. Each is looked up once, and sorting them at the end takes the most time.',
    space: '$O(m)$',
    spaceExplain: 'The map and the lists hold each address once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/accounts-merge',
    blog: null
  }
};
