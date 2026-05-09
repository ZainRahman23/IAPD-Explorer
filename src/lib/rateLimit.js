const hits = new Map();
const WINDOW = 60_000;
const MAX = 60;

export function checkRateLimit(ip) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > WINDOW) {
    hits.set(ip, { start: now, count: 1 });
    return { allowed: true };
  }
  entry.count++;
  if (entry.count > MAX) return { allowed: false };
  return { allowed: true };
}
