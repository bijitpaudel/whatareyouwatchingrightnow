// Same functions as memory.js, but data lives in a Supabase table (survives restarts, works on Vercel)
const U = () => process.env.SUPABASE_URL.trim().replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "") + "/rest/v1/checkins";
// New "sb_secret_..." keys go in the apikey header only. Old JWT keys (eyJ...) also need Authorization.
const H = () => {
  const k = process.env.SUPABASE_SERVICE_KEY.trim();
  return { apikey: k, ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}), "Content-Type": "application/json" };
};
const get = async (qs) => {
  const res = await fetch(`${U()}?${qs}`, { headers: H(), cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error("Supabase " + res.status + ": " + JSON.stringify(data)); // shows the real reason in the logs
  return data;
};

export async function checkIn(deviceId, item, minutes) {
  const now = Date.now();
  // device_id is the primary key, so this REPLACES the device's old check-in
  await fetch(`${U()}?on_conflict=device_id`, {
    method: "POST",
    headers: { ...H(), Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ device_id: deviceId, item_key: item.key, item, started_at: now, expires_at: now + minutes * 60000 }),
  });
}

export async function countsFor(keys) {
  const rows = await get(`expires_at=gt.${Date.now()}&item_key=in.(${keys.join(",")})&select=item_key`);
  const out = Object.fromEntries(keys.map((k) => [k, 0]));
  for (const r of rows) out[r.item_key]++;
  return out;
}
export async function countFor(key) { return (await countsFor([key]))[key]; }

export async function topTitles(limit = 50) {
  const rows = await get(`expires_at=gt.${Date.now()}&select=item,started_at`);
  const byKey = new Map();
  for (const r of rows) {
    const e = byKey.get(r.item.key) || { ...r.item, viewers: 0, since: r.started_at };
    e.viewers++; e.since = Math.min(e.since, r.started_at);
    byKey.set(r.item.key, e);
  }
  return [...byKey.values()].sort((a, b) => b.viewers - a.viewers || a.since - b.since).slice(0, limit);
}
