import { details } from "@/lib/tmdb";
import { checkIn, countFor } from "@/lib/store";

export async function POST(req) {
  const { deviceId, id, type } = await req.json();
  if (!deviceId || !id || !["movie", "tv"].includes(type)) return Response.json({ error: "bad request" }, { status: 400 });
  const item = await details(id, type);
  await checkIn(deviceId, item, item.minutes);
  return Response.json({ ok: true, title: item.title, minutes: item.minutes, viewers: await countFor(item.key) });
}
