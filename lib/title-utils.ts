import type { CatalogMovie } from "@/app/api/dhakaflix/catalog/route";

/** Strip catalog suffixes like "(TV Series 2024– )" / "(2024)" for display. */
export function cleanTitle(title: string): string {
  return title
    .replace(/\s*\((?:TV Series|TV Mini Series|Series|Mini Series)[^)]*\)\s*$/i, "")
    .replace(/\s*\(\d{4}\s*[–—-]\s*\)\s*$/, "")
    .trim();
}

function qualityScore(q: string): number {
  const s = (q || "").toLowerCase();
  if (s.includes("4k") || s.includes("2160")) return 4;
  if (s.includes("1080")) return 3;
  if (s.includes("720")) return 2;
  if (s.includes("480")) return 1;
  return 0;
}

/** Collapse duplicate files of the same title+year, keeping the best copy. */
export function dedupeMovies(movies: CatalogMovie[]): CatalogMovie[] {
  const best = new Map<string, CatalogMovie>();
  const order: string[] = [];
  for (const m of movies) {
    const key = `${cleanTitle(m.title).toLowerCase()}|${m.year || ""}`;
    const existing = best.get(key);
    if (!existing) {
      best.set(key, m);
      order.push(key);
    } else if (
      qualityScore(m.quality) > qualityScore(existing.quality) ||
      (qualityScore(m.quality) === qualityScore(existing.quality) &&
        (m.rating || 0) > (existing.rating || 0))
    ) {
      best.set(key, m);
    }
  }
  return order.map((k) => best.get(k)!);
}
