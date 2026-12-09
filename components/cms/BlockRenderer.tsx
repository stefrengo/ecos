import { asBlocks, sanitizeHtml, videoEmbed } from "@/lib/blocks";

// Mostra i blocchi con lo stile del sito ECOS (server component, nessun JS al client).
export default function BlockRenderer({ blocks }: { blocks: unknown }) {
  const list = asBlocks(blocks);
  return (
    <div className="space-y-5 text-[16px] leading-relaxed text-ink-soft">
      {list.map((b) => {
        switch (b.type) {
          case "paragraph":
            return (
              <p
                key={b.id}
                className="[&_a]:text-navy-dark [&_a]:underline [&_strong]:text-ink"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(b.html) }}
              />
            );
          case "heading": {
            const cls = b.level === 2 ? "mt-10 text-2xl" : b.level === 3 ? "mt-8 text-xl" : "mt-6 text-lg";
            const H = (`h${b.level}`) as "h2" | "h3" | "h4";
            return <H key={b.id} className={`font-display text-ink ${cls}`}>{b.text}</H>;
          }
          case "image":
            return b.url ? (
              <figure key={b.id} className="my-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.url} alt={b.alt} className="w-full rounded-xl2 border border-line" loading="lazy" />
                {b.caption && <figcaption className="mt-2 text-center text-sm text-ink-soft">{b.caption}</figcaption>}
              </figure>
            ) : null;
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag key={b.id} className={`ml-6 space-y-1.5 ${b.ordered ? "list-decimal" : "list-disc"}`}>
                {b.items.filter(Boolean).map((it, i) => <li key={i}>{it}</li>)}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote key={b.id} className="my-8 rounded-xl2 border-l-4 border-pink bg-pink-light/40 px-6 py-5 font-display text-xl text-ink">
                {b.text}
                {b.cite && <footer className="mt-2 font-sans text-sm text-ink-soft">— {b.cite}</footer>}
              </blockquote>
            );
          case "button":
            return b.url ? (
              <p key={b.id}>
                <a
                  href={b.url}
                  className={
                    b.variant === "outline"
                      ? "inline-flex rounded-full border border-navy-dark/30 px-6 py-3 text-[15px] font-semibold text-navy-dark hover:border-navy-dark"
                      : "inline-flex rounded-full bg-orange px-6 py-3 text-[15px] font-semibold text-navy-dark hover:bg-orange-dark"
                  }
                >
                  {b.label}
                </a>
              </p>
            ) : null;
          case "video": {
            const src = videoEmbed(b.url);
            return src ? (
              <div key={b.id} className="relative my-8 aspect-video overflow-hidden rounded-xl2 border border-line">
                <iframe src={src} title="Video" className="absolute inset-0 h-full w-full" allowFullScreen loading="lazy" />
              </div>
            ) : null;
          }
          case "gallery":
            return (
              <div key={b.id} className="my-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {b.images.map((im, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={im.url} alt={im.alt} className="aspect-[4/3] w-full rounded-xl border border-line object-cover" loading="lazy" />
                ))}
              </div>
            );
          case "separator":
            return <hr key={b.id} className="my-10 border-line" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
