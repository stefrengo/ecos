import type { Metadata } from "next";
import Link from "next/link";
import { artemisPosts } from "@/data/artemis";

export const metadata: Metadata = { title: "News" };

export default function ArtemisNews() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="font-display text-4xl text-[#0f3d3a]">News</h1>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {artemisPosts.map((p) => (
          <Link
            key={p.slug}
            href={`/artemis/${p.year}/${p.month}/${p.day}/${p.slug}`}
            className="overflow-hidden rounded-xl2 border border-line shadow-card hover:border-[#157a70]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.thumb} alt="" className="h-52 w-full object-cover" />
            <div className="p-5">
              <h2 className="font-display text-xl text-[#0f3d3a]">{p.title}</h2>
              <p className="mt-2 text-sm text-ink-soft">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
