// Safe localStorage wrapper for theme and solved marks

const THEME_KEY = 'dsa:theme';
const SOLVED_PREFIX = 'dsa:solved:';
const BREAKIT_PREFIX = 'dsa:breakit:';

function read(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (private mode, quota, disabled storage)
  }
}

export function getTheme() {
  const saved = read(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  write(THEME_KEY, next);
  return next;
}

export function toggleTheme() {
  const cur = document.documentElement.dataset.theme || getTheme();
  return setTheme(cur === 'dark' ? 'light' : 'dark');
}

export function isSolved(slug) {
  return read(SOLVED_PREFIX + slug) === '1';
}

export function setSolved(slug, solved) {
  write(SOLVED_PREFIX + slug, solved ? '1' : '0');
  return Boolean(solved);
}

export function toggleSolved(slug) {
  return setSolved(slug, !isSolved(slug));
}

export function countSolved(slugs) {
  let total = 0;
  for (const slug of slugs) {
    if (isSolved(slug)) total++;
  }
  return total;
}

export function getBreakItBest(key) {
  const raw = read(BREAKIT_PREFIX + key);
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export function setBreakItBest(key, score) {
  const prev = getBreakItBest(key);
  const next = Math.max(prev, Number(score) || 0);
  if (next > prev) {
    write(BREAKIT_PREFIX + key, String(next));
  }
  return next;
}

const LAST_KEY = 'dsa:last';
const DRAFT_PREFIX = 'dsa:draft:';

export function getLast() {
  try {
    const last = JSON.parse(read(LAST_KEY) || 'null');
    return last && typeof last.slug === 'string' ? last : null;
  } catch {
    return null;
  }
}

export function setLast(place) {
  write(LAST_KEY, JSON.stringify(place));
}

export function getDraft(key) {
  return read(DRAFT_PREFIX + key);
}

export function setDraft(key, value) {
  write(DRAFT_PREFIX + key, value);
}
