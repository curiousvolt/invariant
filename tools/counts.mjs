// Comparisons shown by the race: steps with a non-empty compare list. n = 16.
const n=16, up=[...Array(n).keys()];
for (const s of ['selection-sort','bubble-sort','insertion-sorting','merge-sorting','quick-sorting','recursive-bubble-sort','recursive-insertion-sort']) {
  const p=(await import(`../site/data/problems/${s}.js`)).default, a=p.approaches.at(-1);
  const c=x=>a.generateSteps([...x]).filter(t=>t.compare?.length).length;
  console.log(s.padEnd(26),'sorted',c(up),'reversed',c([...up].reverse()));
}
