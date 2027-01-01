import { NextRequest, NextResponse } from "next/server";

const TMDB_API_KEY = process.env.TMDB_API_KEY || "";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const cache = new Map<string, unknown>();
const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title")?.trim();
  const year = searchParams.get("year") || "";
  if (!title) return NextResponse.json({ error: "Missing title" }, { status: 400 });
  if (!TMDB_API_KEY) return NextResponse.json({ found: false });

  const cacheKey = `${title.toLowerCase()}_${year}`;
  if (cache.has(cacheKey)) {
    return NextResponse.json(cache.get(cacheKey), { headers: CACHE_HEADERS });
  }

  try {
    const searchRes = await fetch(
      `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(title)}&language=en-US&page=1`
    );
    if (!searchRes.ok) return NextResponse.json({ found: false });
    const searchData = await searchRes.json();
    const results = (searchData.results || []).filter(
      (r: { media_type: string }) => r.media_type === "movie" || r.media_type === "tv"
    );
    const match =
      results.find((r: { release_date?: string; first_air_date?: string }) =>
        (r.release_date || r.first_air_date || "").startsWith(year)
      ) || results[0];
    if (!match) return NextResponse.json({ found: false });

    const detailRes = await fetch(
      `${TMDB_BASE_URL}/${match.media_type}/${match.id}?api_key=${TMDB_API_KEY}&language=en-US&append_to_response=credits`
    );
    if (!detailRes.ok) return NextResponse.json({ found: false });
    const d = await detailRes.json();

    const payload = {
      found: true,
      tagline: d.tagline || "",
      genres: (d.genres || []).map((g: { name: string }) => g.name),
      runtime: d.runtime || d.episode_run_time?.[0] || null,
      releaseDate: d.release_date || d.first_air_date || "",
      language: (d.original_language || "").toUpperCase(),
      voteAverage: d.vote_average || null,
      voteCount: d.vote_count || null,
      status: d.status || "",
      seasons: d.number_of_seasons || null,
      episodes: d.number_of_episodes || null,
      directors: (d.credits?.crew || [])
        .filter((c: { job: string }) => c.job === "Director" || c.job === "Creator")
        .map((c: { name: string }) => c.name)
        .slice(0, 3),
      cast: (d.credits?.cast || []).slice(0, 12).map((c: { name: string; character: string; profile_path: string | null }) => ({
        name: c.name,
        character: c.character,
        photo: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null,
      })),
    };
    cache.set(cacheKey, payload);
    return NextResponse.json(payload, { headers: CACHE_HEADERS });
  } catch {
    return NextResponse.json({ found: false });
  }
}
