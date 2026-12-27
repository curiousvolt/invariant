// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure post(user, tweet):',
  '  time = time + 1',
  '  append (time, tweet) to tweets[user]',
  '',
  'procedure follow(a, b):',
  '  add b to follows[a]',
  '',
  'procedure unfollow(a, b):',
  '  remove b from follows[a]',
  '',
  'procedure feed(user):',
  '  heap = max-heap by time, answer = empty list',
  '  for each p in follows[user] and user:',
  '    if p has tweets: add the newest tweet of p to heap',
  '  while heap is not empty and answer has fewer than 10 tweets:',
  '    take the newest tweet out of heap, append it to answer',
  '    add the tweet before it, from the same person, to heap',
  '  return answer'
];

export default {
  slug: 'design-twitter',
  topic: 'heaps',
  title: 'Design Twitter',
  summary: 'Build a small message service. `post u t` lets user $u$ write the tweet number $t$. `follow a b` and `unfollow a b` say whose tweets $a$ wants to see. `feed u` gives the $10$ newest tweets written by $u$ or by the people $u$ follows, newest first. Nobody follows themselves.',
  defaultInput: { calls: [['post', 1, 5], ['post', 2, 6], ['post', 2, 8], ['follow', 1, 2], ['post', 1, 7], ['feed', 1], ['unfollow', 1, 2], ['feed', 1]] },
  extraInputs: [{ calls: [['feed', 1]] }, { calls: [['post', 1, 4], ['feed', 1], ['feed', 2]] }, { calls: [['post', 1, 1], ['post', 2, 2], ['post', 3, 3], ['follow', 1, 2], ['follow', 1, 3], ['feed', 1]] }],
  makeInput() {
    const user = () => 1 + Math.floor(Math.random() * 3);
    const calls = [];
    let tweet = 0;
    while (calls.length < 7) {
      const roll = Math.random();
      const [a, b] = [1, 2, 3].sort(() => Math.random() - 0.5);
      if (roll < 0.6) calls.push(['post', user(), tweet += 1 + Math.floor(Math.random() * 3)]);
      else if (roll < 0.85) calls.push(['follow', a, b]);
      else calls.push(['unfollow', a, b]);
    }
    calls.push(['feed', user()]);
    return { calls };
  },
  expected({ calls }) {
    const all = [];
    const pairs = new Set();
    const out = [];
    for (const [name, a, b] of calls) {
      if (name === 'post') all.unshift([a, b]);
      else if (name === 'follow') pairs.add(`${a}>${b}`);
      else if (name === 'unfollow') pairs.delete(`${a}>${b}`);
      else out.push(all.filter(([u]) => u === a || pairs.has(`${a}>${u}`)).slice(0, 10).map(([, t]) => t));
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    Twitter mine;',
    '    vector<pair<int, int>> all;',
    '    bool f[6][6] = {};',
    '    for (int k = 0; k < 300; ++k) {',
    '      int a = rand() % 6, b = rand() % 6, roll = rand() % 5;',
    '      if (roll < 2) { mine.post(a, k); all.push_back({a, k}); }',
    '      else if (roll == 2 && a != b) { mine.follow(a, b); f[a][b] = true; }',
    '      else if (roll == 3 && a != b) { mine.unfollow(a, b); f[a][b] = false; }',
    '      else {',
    '        vector<int> want;',
    '        for (int i = (int)all.size() - 1; i >= 0 && want.size() < 10; --i) if (all[i].first == a || f[a][all[i].first]) want.push_back(all[i].second);',
    '        if (mine.feed(a) != want) return 1;',
    '      }',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You follow hundreds of people who have written thousands of messages. How do you find the ten newest without looking at all of them?',
    uses: [
      { title: 'Merging sorted lists', detail: 'Each person has an own list in order of time. The feed is the start of all these lists merged.' },
      { title: 'Choosing how to store', detail: 'Writing is quick and simple here, and the work is done when someone reads.' }
    ]
  },
  story: {
    title: 'Several piles of letters',
    text: 'Each person has a pile of letters, with the newest on top. You want the ten newest letters from several piles. Look only at the letters on top. The newest of all must be one of them, for everything below in a pile is older. Take it, and the next letter of this pile becomes visible. Choose again among the top ones. A heap keeps the visible letters in order, so you need not compare all piles each time.'
  },
  guessFirst: {
    question: 'You follow $3$ people. How many tweets must you compare to find the newest one, your own included?',
    choices: ['$4$', 'All of them', '$10$'],
    correctIndex: 0,
    explanation: 'Only the newest tweet of each person can be the newest of all.'
  },
  onlyOneNote: 'You could also collect all tweets of these people and sort them by time. That is simple, but slow if someone has written a lot.',
  approaches: [
    {
      id: 'merge-with-heap',
      name: 'Merge the newest with a heap',
      wasteful: null,
      idea: 'Store the tweets of each person in order of time. For a feed, put the newest tweet of each person into a max-heap. Take the newest out, and put in the one before it from the same person.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <queue>',
        '#include <tuple>',
        '#include <unordered_map>',
        '#include <unordered_set>',
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'class Twitter {',
        '    int time = 0;',
        '    unordered_map<int, vector<pair<int, int>>> tweets;',
        '    unordered_map<int, unordered_set<int>> follows;',
        '',
        'public:',
        '    void post(int user, int tweet) {',
        '        time++;',
        '        tweets[user].push_back({time, tweet});',
        '    }',
        '',
        '    void follow(int a, int b) {',
        '        follows[a].insert(b);',
        '    }',
        '',
        '    void unfollow(int a, int b) {',
        '        follows[a].erase(b);',
        '    }',
        '',
        '    vector<int> feed(int user) {',
        '        priority_queue<tuple<int, int, int>> heap;',
        '        vector<int> answer;',
        '        vector<int> people(follows[user].begin(), follows[user].end());',
        '        people.push_back(user);',
        '        for (int p : people) {',
        '            int last = (int)tweets[p].size() - 1;',
        '            if (last >= 0) {',
        '                heap.push({tweets[p][last].first, p, last});',
        '            }',
        '        }',
        '        while (!heap.empty() && answer.size() < 10) {',
        '            int p = get<1>(heap.top());',
        '            int i = get<2>(heap.top());',
        '            heap.pop();',
        '            answer.push_back(tweets[p][i].second);',
        '            if (i > 0) {',
        '                heap.push({tweets[p][i - 1].first, p, i - 1});',
        '            }',
        '        }',
        '        return answer;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is a feed?',
          answer: 'The newest tweets from several lists that are sorted by time.',
          choices: [
            { text: 'The start of several sorted lists merged', why: 'Each person has a list in order of time.', right: true },
            { text: 'The newest tweet of each person', why: 'One person may have written several of the newest.' },
            { text: 'All tweets there are', why: 'Only those of the user and the people followed.' }
          ],
          code: ['feed = merge the lists of these people, newest first, at most 10'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats while a feed is built?',
          answer: 'Take the newest of all candidates.',
          choices: [
            { text: 'Take the newest one that is visible', why: 'Up to ten times.', right: true },
            { text: 'Go through all tweets of one person', why: 'Then the persons would not be mixed.' },
            { text: 'Sort all tweets', why: 'Ten are enough.' }
          ],
          code: ['candidates = newest tweet of each person', 'up to 10 times:', '  take the newest candidate'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A tweet of person $p$ has been taken. What becomes a candidate now?',
          answer: 'The tweet that $p$ wrote before it.',
          choices: [
            { text: 'The one before it, from the same person', why: 'It was hidden by the one just taken.', right: true },
            { text: 'The next one of another person', why: 'Their newest ones are candidates already.' },
            { text: 'Nothing', why: 'Then each person could appear only once.' }
          ],
          code: ['candidates = newest tweet of each person', 'up to 10 times:', '  take the newest candidate', '  its person adds the tweet before it'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the service store?',
          answer: 'The tweets of each person, whom each one follows, and a clock.',
          choices: [
            { text: 'Tweets, follows, and a running number for the time', why: 'The number tells which of two tweets is newer.', right: true },
            { text: 'A finished feed for each person', why: 'That is another design, with much more work when writing.' },
            { text: 'Only the tweets', why: 'Then you would not know whose tweets to show.' }
          ],
          code: [...plan.slice(0, 11), '  answer = up to 10 newest tweets of user and follows[user], merged with a heap', '  return answer'],
          added: [0, 1, 2, 4, 5, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the loop for the feed end?',
          answer: 'After ten tweets, or when no candidate is left.',
          choices: [
            { text: 'At ten tweets or an empty heap', why: 'There may be fewer than ten.', right: true },
            { text: 'Only at ten tweets', why: 'With few tweets you would take from an empty heap.' },
            { text: 'When each person has appeared', why: 'It is about time, not about persons.' }
          ],
          code: plan,
          added: [11, 12, 13, 14, 15, 16, 17]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if a person has not written anything?',
          answer: 'Nothing is put into the heap for this person.',
          choices: [
            { text: 'Skip this person', why: 'There is no newest tweet.', right: true },
            { text: 'Put a $0$ into the heap', why: 'It would show up in the feed.' },
            { text: 'Stop following', why: 'That is not for the service to decide.' }
          ],
          code: plan,
          added: [13]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        const users = [...new Set(calls.flatMap(([name, a, b]) => (name === 'post' || name === 'feed' ? [a] : [a, b])))].sort((x, y) => x - y);
        const tweets = new Map(users.map((u) => [u, []]));
        const follows = new Map(users.map((u) => [u, new Set()]));
        const out = [];
        let [time, now, asks] = [0, -1, 0];
        const push = (o, more = []) => steps.push({ items: [], trays: [tray('calls', calls.map((c) => c.join(' ')), now < 0 ? [] : [now]), ...users.map((u) => tray(`user ${u}${follows.get(u).size ? `, follows ${[...follows.get(u)].join(' and ')}` : ''}`, tweets.get(u).map(([, t]) => `#${t}`))), ...more], vars: { time }, ...o });
        push({ say: 'Nobody has written anything. Each user has an empty list.', pseudoLine: 0, cppLine: [8, 9, 10, 11] });
        calls.forEach(([name, a, b], k) => {
          now = k;
          if (name === 'post') {
            time++;
            tweets.get(a).push([time, b]);
            push({ say: `User ${a} writes tweet ${b}, at time ${time}. It goes to the end of the list.`, pseudoLine: [0, 1, 2], cppLine: [14, 15, 16] });
          } else if (name === 'follow') {
            const old = follows.get(a).has(b);
            follows.get(a).add(b);
            push({ say: old ? `User ${a} follows user ${b} already. Nothing changes.` : `User ${a} now follows user ${b}.`, pseudoLine: [4, 5], cppLine: [19, 20] });
          } else if (name === 'unfollow') {
            const old = follows.get(a).has(b);
            follows.get(a).delete(b);
            push({ say: old ? `User ${a} no longer follows user ${b}.` : `User ${a} did not follow user ${b}. Nothing changes.`, pseudoLine: [7, 8], cppLine: [23, 24] });
          } else {
            const people = [...follows.get(a), a];
            const heap = people.filter((p) => tweets.get(p).length).map((p) => [p, tweets.get(p).length - 1]);
            const at = ([p, i]) => tweets.get(p)[i];
            const sort = () => heap.sort((x, y) => at(y)[0] - at(x)[0]);
            sort();
            const answer = [];
            const show = () => [tray('heap (newest first)', heap.map((h) => `#${at(h)[1]} at ${at(h)[0]}`), heap.length ? [0] : []), tray('feed', answer.map((t) => `#${t}`))];
            const say = `Feed for user ${a}: look at the newest tweet of ${people.length === 1 ? `user ${a} alone` : `users ${people.sort((x, y) => x - y).join(', ')}`}.`;
            if (!heap.length) {
              push({ say, pseudoLine: [10, 11, 12, 13], cppLine: [27, 28, 29, 30, 31, 32, 33, 34], ...(asks++ < 3 ? { ask: ask('What is in the feed?', ['Nothing', 'None of them has written anything.', true], [`Tweet ${a}`, 'That is the number of the user.'], ['The tweets of the others', `User ${a} does not follow them, or they have written nothing.`]) } : {}) }, show());
            } else push({ say, pseudoLine: [10, 11, 12, 13], cppLine: [27, 28, 29, 30, 31, 32, 33, 34, 35] }, show());
            while (heap.length && answer.length < 10) {
              const [p, i] = heap[0];
              const [when, t] = at(heap[0]);
              if (asks < 3) {
                asks++;
                const others = heap.slice(1).map((h) => at(h)[1]);
                const older = i > 0 ? tweets.get(p)[i - 1][1] : null;
                push({ say: `${heap.length === 1 ? 'One tweet is' : `${heap.length} tweets are`} in the heap.`, pseudoLine: 14, cppLine: 38 }, show());
                steps[steps.length - 1].ask = ask('Which tweet comes next in the feed?', [`#${t}`, `It was written at time ${when}, and nothing newer is left.`, true], ...others.map((x) => [`#${x}`, 'It is older.']), ...(older === null ? [] : [[`#${older}`, 'It is older, and not in the heap yet.']]), ['None', 'There is still one in the heap.'], ['It cannot be known', 'The heap has the newest one on top.']);
              }
              heap.shift();
              answer.push(t);
              if (i > 0) heap.push([p, i - 1]);
              sort();
              push({ say: `Take #${t} from user ${p}. ${i > 0 ? `The one before it, #${tweets.get(p)[i - 1][1]}, goes into the heap.` : `User ${p} has no older one.`}`, pseudoLine: i > 0 ? [15, 16] : 15, cppLine: i > 0 ? [38, 39, 40, 41, 42, 43, 44] : [38, 39, 40, 41, 42, 43] }, show());
            }
            out.push([...answer]);
            push({ say: answer.length ? `The feed is ${answer.map((t) => `#${t}`).join(', ')}.` : 'The feed is empty.', pseudoLine: 17, cppLine: 47 }, show());
          }
        });
        now = -1;
        push({ say: 'All calls are done.', pseudoLine: 10, cppLine: 8, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the user\'s own tweets.',
    'Ordering by the number of the tweet. The time decides, not the number.',
    'Taking only one tweet from each person.'
  ],
  quiz: [
    {
      q: 'Someone follows $200$ people. How large does the heap get at most?',
      choices: [
        { text: '$201$', why: 'One tweet for each person, the user included. Each one taken is replaced by at most one.', right: true },
        { text: '$10$', why: 'That is the size of the feed.' },
        { text: 'As large as the number of all tweets', why: 'Older ones wait outside.' }
      ]
    },
    {
      q: 'What happens to tweets of a person whom you stop following?',
      choices: [
        { text: 'They are missing in the next feed', why: 'The feed is built anew each time.', right: true },
        { text: 'They stay in your feed', why: 'The person is no longer in the list of people.' },
        { text: 'They are deleted', why: 'Others may still follow this person.' }
      ]
    },
    {
      q: 'Another design writes each new tweet into the feeds of all followers at once. When is that bad?',
      choices: [
        { text: 'When someone has millions of followers', why: 'One tweet would then cause millions of writes.', right: true },
        { text: 'When people read a lot', why: 'Then it is good, for reading becomes easy.' },
        { text: 'When people write little', why: 'Then there is little work.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$ to post, $O(f + 10 \\log f)$ for a feed',
    timeExplain: '$f$ is the number of people followed. The heap starts with one tweet each, and at most ten are taken.',
    space: '$O(t + f)$',
    spaceExplain: 'All tweets $t$ and all pairs of people who follow each other.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/design-twitter',
    blog: null
  }
};
