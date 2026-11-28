/** Returns 1–2 uppercase initials from a full name. */
export function getInitials(name = '') {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** Formats an ISO date string as "28 Nov 2026". */
export function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(dateStr))
}

/** Formats seconds as "MM:SS". */
export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** Returns a CSS class color name based on a 0–100 score. */
export function getScoreColor(score) {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}

/** Maps a difficulty string to a badge variant. */
export function getDifficultyBadge(level = '') {
  const map = {
    easy:      'success',
    beginner:  'success',
    medium:    'warning',
    intermediate: 'warning',
    hard:      'danger',
    advanced:  'danger',
  }
  return map[level.toLowerCase()] ?? 'gray'
}

/** Clamps a value between min and max. */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}

/** Joins class strings, filtering falsy values. */
export function clsx(...classes) {
  return classes.filter(Boolean).join(' ')
}

/** Promise-based sleep. */
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
