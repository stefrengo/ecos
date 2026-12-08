import type { Metadata } from "next";
import { partners } from "@/data/artemis";

export const metadata: Metadata = { title: "Partnership" };

function Block({ main }: { main: boolean }) {
  return (
    <div className="mt-8 space-y-10">
      {partners
        .filter((p) => p.main === main)
        .map((p) => (
          <section key={p.name} className="rounded-xl2 border border-line p-6">
            {p.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.logo} alt={p.name} className="mb-4 h-16 w-auto max-w-[240px] object-contain" />
            )}
            <h3 className="font-display text-2xl text-[#0f3d3a]">{p.name}</h3>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm font-semibold text-[#157a70] underline"
            >
              Official website
            </a>
            {p.text.map((t) => (
              <p key={t.slice(0, 40)} className="mt-3 leading-relaxed text-ink-soft">
                {t}
              </p>
            ))}
          </section>
        ))}
    </div>
  );
}

export default function Partnership() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <h1 className="font-display text-4xl text-[#0f3d3a]">Partnership</h1>
      <h2 className="mt-10 font-display text-3xl text-[#157a70]">Main Partners</h2>
      <Block main />
      <h2 className="mt-14 font-display text-3xl text-[#157a70]">Associated Partners</h2>
      <Block main={false} />
    </div>
  );
}
