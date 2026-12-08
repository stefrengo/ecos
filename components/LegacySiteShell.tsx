import Link from "next/link";
import { siteNav } from "@/lib/legacy";

const titles: Record<string, string> = {
  sphere: "SPHERE – Sport Healing Rehabilitation",
  same: "SAME Project",
  msds: "MSDS – Mindfulness Skills Development in competitive Sports coaching",
};

export default function LegacySiteShell({ site, children }: { site: string; children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Link href={`/${site}`} className="font-display text-xl text-navy-dark">
            {titles[site] ?? site}
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm font-semibold">
            {siteNav(site).slice(0, 8).map((p) => (
              <Link key={p.path} href={`/${site}/${p.path}`} className="rounded-full px-3 py-2 text-ink-soft hover:bg-navy-light">
                {p.title}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-line py-8 text-center text-sm text-ink-soft">
        <Link href="/" className="underline">ECOS Europe</Link> · progetto co-finanziato dall&apos;Unione Europea
      </footer>
    </>
  );
}
