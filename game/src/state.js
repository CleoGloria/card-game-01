// Ladder progression: unlocked duels + best stars, kept in localStorage
// when available (guarded so Node tests and privacy modes never crash).
const KEY = 'starforge-duel-progress-v1';

export function loadProgress() {
  try {
    const raw = globalThis.localStorage && globalThis.localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p.stars)) return { stars: p.stars.slice(0, 6) };
    }
  } catch { /* fall through to fresh progress */ }
  return { stars: [0, 0, 0, 0, 0, 0] };
}

export function saveProgress(progress) {
  try {
    if (globalThis.localStorage) globalThis.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch { /* storage unavailable: progress simply will not persist */ }
}

export function isUnlocked(progress, index) {
  return index === 0 || progress.stars[index - 1] > 0;
}

export function recordWin(progress, index, stars) {
  progress.stars[index] = Math.max(progress.stars[index] || 0, stars);
  saveProgress(progress);
  return progress;
}
