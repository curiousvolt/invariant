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

// The theme the visitor chose themselves, or null while we follow the system.
export function getSavedTheme() {
  const saved = read(THEME_KEY);
  return saved === 'light' || saved === 'dark' ? saved : null;
}

export function getTheme() {
  const saved = getSavedTheme();
  if (saved) return saved;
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

export function getLast() {
  try {
    const last = JSON.parse(read(LAST_KEY) || 'null');
    if (!last || typeof last.slug !== 'string' || typeof last.title !== 'string') return null;
    const whole = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);
    return { ...last, approach: whole(last.approach), step: whole(last.step), total: whole(last.total) };
  } catch {
    return null;
  }
}

export function setLast(place) {
  write(LAST_KEY, JSON.stringify(place));
}
