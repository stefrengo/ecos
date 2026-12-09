import { getAllNews, type NewsMeta } from "@/lib/news";
import { getPosts } from "@/lib/cms";
import { blocksToText, asBlocks } from "@/lib/blocks";

// Unisce le news dei file Markdown con quelle inserite dall'area admin.
export async function getMergedNews(): Promise<NewsMeta[]> {
  const files = getAllNews();
  const db = await getPosts();
  const fromDb: NewsMeta[] = db.map((p) => ({
    slug: p.slug,
    title: p.title,
    date: (p.published_at ?? p.created_at).slice(0, 10),
    excerpt: p.excerpt ?? "",
    category: p.category ?? "generale",
    tags: p.tags ?? [],
    author: "Redazione ECOS",
    cover: p.cover_url ?? undefined,
    readingTime: Math.max(1, Math.round(blocksToText(asBlocks(p.content)).split(/\s+/).length / 200)),
  }));
  const slugs = new Set(files.map((f) => f.slug));
  return [...files, ...fromDb.filter((d) => !slugs.has(d.slug))].sort((a, b) => b.date.localeCompare(a.date));
}
