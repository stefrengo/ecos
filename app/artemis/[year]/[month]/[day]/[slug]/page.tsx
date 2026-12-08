import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { artemisPosts } from "@/data/artemis";

type P = { year: string; month: string; day: string; slug: string };

export function generateStaticParams(): P[] {
  return artemisPosts.map(({ year, month, day, slug }) => ({ year, month, day, slug }));
}

const find = (p: P) =>
  artemisPosts.find((x) => x.year === p.year && x.month === p.month && x.day === p.day && x.slug === p.slug);

export function generateMetadata({ params }: { params: P }): Metadata {
  const post = find(params);
  return { title: post?.title ?? "News", description: post?.excerpt };
}

export default function ArtemisPost({ params }: { params: P }) {
  const post = find(params);
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-4xl text-[#0f3d3a]">{post.title}</h1>
      <p className="mt-2 text-sm text-ink-soft">{post.date}</p>
      {post.lead && <p className="mt-6 text-lg font-semibold text-ink">{post.lead}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={post.hero} alt="" className="my-8 h-auto w-full rounded-xl2" />
      {post.body.map((t) => (
        <p key={t.slice(0, 40)} className="mb-4 leading-relaxed text-ink-soft">
          {t}
        </p>
      ))}
    </article>
  );
}
