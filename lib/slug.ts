export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\((?:tv series|tv mini series|series)[^)]*\)/gi, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function baseSlug(title: string, year?: number): string {
  const base = slugify(title) || "title";
  return year ? `${base}-${year}` : base;
}

export function moviePath(movie: { slug?: string; id: string; title?: string; year?: number }): string {
  if (movie.slug) return `/movie/${movie.slug}`;
  if (movie.title) return `/movie/${baseSlug(movie.title, movie.year)}`;
  return `/movie/${encodeURIComponent(movie.id)}`;
}
