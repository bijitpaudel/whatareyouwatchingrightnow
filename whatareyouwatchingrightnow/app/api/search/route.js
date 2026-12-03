import { search } from "@/lib/tmdb";
import { countsFor } from "@/lib/store";

export async function GET(req) {
  const q = new URL(req.url).searchParams.get("q");
  if (!q || q.length < 2) return Response.json([]);
  const results = await search(q);
  const counts = await countsFor(results.map((r) => r.key)); // one lookup for all results
  return Response.json(results.map((r) => ({ ...r, viewers: counts[r.key] || 0 })));
}
