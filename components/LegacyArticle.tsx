import { renderHtml, type LegacyItem } from "@/lib/legacy";

export default function LegacyArticle({ item }: { item: LegacyItem }) {
  const date = item.type === "post" ? new Date(item.date).toLocaleDateString(item.lang === "it" ? "it-IT" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-3xl text-ink sm:text-4xl">{item.title}</h1>
      {date && <p className="mt-2 text-sm text-ink-soft">{date}</p>}
      <div
        className="legacy-content mt-8"
        // Contenuto proprio importato dal vecchio sito ECOS.
        dangerouslySetInnerHTML={{ __html: renderHtml(item.html) }}
      />
    </article>
  );
}
