"use client"; // this page runs in the browser (it has buttons, typing, timers)
import { useEffect, useState } from "react";

const img = (p, size = "w342") => `https://image.tmdb.org/t/p/${size}${p}`;

// Smooth size by rank: #1 is 240px wide, #50 is 80px, shrinking a little with every rank
const sizeOf = (rank) => Math.round(240 - 160 * Math.pow(rank / 49, 0.6));

// Anonymous ID saved in this browser so one device = one active check-in
function getDeviceId() {
  let id = localStorage.getItem("deviceId");
  if (!id) { id = crypto.randomUUID(); localStorage.setItem("deviceId", id); }
  return id;
}

export default function Home() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [wall, setWall] = useState([]);
  const [msg, setMsg] = useState("");

  const loadWall = () => fetch("/api/wall").then((r) => r.json()).then(setWall).catch(() => {});

  // load the wall now, then every 15 seconds
  useEffect(() => { loadWall(); const t = setInterval(loadWall, 15000); return () => clearInterval(t); }, []);

  // search 400ms after the user stops typing
  useEffect(() => {
    const t = setTimeout(() => {
      if (q.length < 2) return setResults([]);
      fetch("/api/search?q=" + encodeURIComponent(q)).then((r) => r.json()).then(setResults).catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [q]);

  async function watch(item) {
    const res = await fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: getDeviceId(), id: item.id, type: item.type }),
    });
    const d = await res.json();
    if (d.ok) setMsg(`You're watching ${d.title} (${d.minutes} min). ${d.viewers} watching now.`);
    setQ(""); setResults([]); loadWall();
  }

  return (
    <main>
      <h1>What are you watching right now?</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a movie or series..." />
      {msg && <p className="msg">{msg}</p>}

      {results.length > 0 && (
        <div className="results">
          {results.map((r) => (
            <div key={r.key} className="result">
              <img src={img(r.poster, "w92")} alt="" />
              <div><b>{r.title}</b> <span>{r.year}</span><br />
                <small>{r.viewers > 0 ? `${r.viewers} watching now` : "Nobody yet, be the first"}</small></div>
              <button onClick={() => watch(r)}>I'm watching this</button>
            </div>
          ))}
        </div>
      )}

      <div className="wall">
        {wall.map((w, i) => (
          <div key={w.key} className="poster" style={{ width: sizeOf(i) }} title={`${w.title}: ${w.viewers} watching`}>
            <img src={img(w.poster)} alt={w.title} />
            {w.viewers > 0 && <span className="badge">{w.viewers}</span>}
          </div>
        ))}
      </div>

      <footer>This product uses the TMDB API but is not endorsed or certified by TMDB.</footer>
    </main>
  );
}
