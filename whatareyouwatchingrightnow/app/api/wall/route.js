import { trending } from "@/lib/tmdb";
import { topTitles } from "@/lib/store";

export const dynamic = "force-dynamic"; // always fresh, never cached

export async function GET() {
  const wall = await topTitles(50);
  // not enough real viewers yet? fill the empty slots with trending titles (0 viewers)
  if (wall.length < 50) {
    const have = new Set(wall.map((w) => w.key));
    const filler = (await trending()).filter((t) => !have.has(t.key)).map((t) => ({ ...t, viewers: 0 }));
    wall.push(...filler.slice(0, 50 - wall.length));
  }
  return Response.json(wall);
}
