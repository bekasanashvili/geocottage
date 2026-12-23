const minute = 60_000;
const maxAttempts = 3;
const blockTime = 15 * minute;

// shortcut: each server counts on its own and forgets on restart, move this to
// the database if attackers get past it by reaching several Vercel servers.
const visitors = new Map<string, { times: number[]; blockedUntil: number }>();

/** Counts one attempt. Returns the milliseconds left if the visitor is blocked, otherwise 0. */
export function countAttempt(visitor: string, now = Date.now()) {
  for (const [key, { times, blockedUntil }] of visitors) {
    if (blockedUntil <= now && times.every((time) => time <= now - minute)) {
      visitors.delete(key);
    }
  }
  const entry = visitors.get(visitor) ?? { times: [], blockedUntil: 0 };
  if (entry.blockedUntil > now) return entry.blockedUntil - now;

  entry.times = entry.times.filter((time) => time > now - minute);
  if (entry.times.length >= maxAttempts) {
    visitors.set(visitor, { times: [], blockedUntil: now + blockTime });
    return blockTime;
  }
  entry.times.push(now);
  visitors.set(visitor, entry);
  return 0;
}
