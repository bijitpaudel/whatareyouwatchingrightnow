// One check-in per device. Stored in memory, so it resets when the server restarts.
// Later we replace ONLY this file with Supabase; the rest of the app stays the same.
const g = globalThis;
if (!g.__checkins) g.__checkins = new Map(); // deviceId -> { item, startedAt, expiresAt }
const checkins = g.__checkins;

function purgeExpired() {
  const now = Date.now();
  for (const [dev, c] of checkins) if (c.expiresAt <= now) checkins.delete(dev);
}

// A new check-in REPLACES the device's old one (anti-spam: 1 active watch per device)
export function checkIn(deviceId, item, minutes) {
  const now = Date.now();
  checkins.set(deviceId, { item, startedAt: now, expiresAt: now + minutes * 60000 });
}

export function countFor(key) {
  purgeExpired();
  let n = 0;
  for (const c of checkins.values()) if (c.item.key === key) n++;
  return n;
}

// Top N titles by viewers. Ties: whoever started watching first stays higher (no flicker).
export function topTitles(limit = 50) {
  purgeExpired();
  const byKey = new Map();
  for (const c of checkins.values()) {
    const e = byKey.get(c.item.key) || { ...c.item, viewers: 0, since: c.startedAt };
    e.viewers++;
    e.since = Math.min(e.since, c.startedAt);
    byKey.set(c.item.key, e);
  }
  return [...byKey.values()].sort((a, b) => b.viewers - a.viewers || a.since - b.since).slice(0, limit);
}

export function countsFor(keys) {
  return Object.fromEntries(keys.map((k) => [k, countFor(k)]));
}
