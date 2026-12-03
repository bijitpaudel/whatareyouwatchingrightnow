const BASE = "https://api.themoviedb.org/3";

async function tmdb(path) {
  const res = await fetch(BASE + path, {
    headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
    next: { revalidate: 3600 }, // cache TMDB answers for 1 hour (never cache our counts)
  });
  if (!res.ok) throw new Error("TMDB error " + res.status);
  return res.json();
}

// Turn a raw TMDB item into the small shape we use everywhere
const clean = (r, type) => ({
  key: `${type}-${r.id}`,
  id: r.id,
  type,
  title: r.title || r.name,
  year: (r.release_date || r.first_air_date || "").slice(0, 4),
  poster: r.poster_path,
});

export async function search(q) {
  const data = await tmdb(`/search/multi?query=${encodeURIComponent(q)}&include_adult=false`);
  return data.results
    .filter((r) => (r.media_type === "movie" || r.media_type === "tv") && r.poster_path)
    .slice(0, 12)
    .map((r) => clean(r, r.media_type));
}

export async function trending() {
  const data = await tmdb("/trending/all/day");
  return data.results
    .filter((r) => (r.media_type === "movie" || r.media_type === "tv") && r.poster_path)
    .map((r) => clean(r, r.media_type));
}

// How long (minutes) someone is "watching": movie runtime, or avg episode length. Default 120.
export async function details(id, type) {
  const d = await tmdb(`/${type}/${id}`);
  const minutes = type === "movie" ? d.runtime : (d.episode_run_time && d.episode_run_time[0]) || d.last_episode_to_air?.runtime;
  return { ...clean(d, type), minutes: minutes || 120 };
}
