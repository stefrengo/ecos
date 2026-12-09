import Link from "next/link";
import { requireStaff } from "@/lib/adminAuth";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata = { title: "Bacheca" };

export default async function Dashboard() {
  const user = await requireStaff();
  const sb = supabaseServer();
  const count = async (t: string, status?: string) => {
    let q = sb.from(t).select("id", { count: "exact", head: true });
    if (status) q = q.eq("status", status);
    return (await q).count ?? 0;
  };
  const [posts, pages, projects, drafts1, drafts2, drafts3] = await Promise.all([
    count("posts"), count("pages"), count("projects"), count("posts", "draft"), count("pages", "draft"), count("projects", "draft"),
  ]);
  const { data: recent } = await sb.from("posts").select("id,title,status,updated_at").order("updated_at", { ascending: false }).limit(5);
  const card = "rounded border border-[#c3c4c7] bg-white p-5";
  return (
    <div className="space-y-6">
      <h1 className="text-[23px] font-normal text-ink">Bacheca</h1>
      <div className={`${card} border-l-4 border-l-pink`}>
        <p className="font-display text-xl text-ink">Benvenuto{user.name ? `, ${user.name.split(" ")[0]}` : ""}.</p>
        <p className="mt-1 text-sm text-ink-soft">Da qui puoi pubblicare news, creare pagine e schede progetto. Tutto ciò che pubblichi compare subito sul sito.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/admin/news/new" className="rounded bg-navy px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-navy-dark">Scrivi una news</Link>
          <Link href="/admin/projects/new" className="rounded border border-navy px-3.5 py-1.5 text-[13px] font-semibold text-navy hover:bg-navy-light">Aggiungi un progetto</Link>
          <Link href="/admin/pages/new" className="rounded border border-navy px-3.5 py-1.5 text-[13px] font-semibold text-navy hover:bg-navy-light">Crea una pagina</Link>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[["News", posts, drafts1, "/admin/news"], ["Pagine", pages, drafts2, "/admin/pages"], ["Progetti", projects, drafts3, "/admin/projects"]].map(([l, n, d, h]) => (
          <Link key={l as string} href={h as string} className={`${card} hover:shadow-md`}>
            <p className="text-3xl font-semibold text-ink">{n as number}</p>
            <p className="text-sm text-ink-soft">{l as string} · {d as number} in bozza</p>
          </Link>
        ))}
      </div>
      <section className={card}>
        <h2 className="mb-3 text-[15px] font-semibold text-ink">Ultime news modificate</h2>
        {(recent ?? []).length === 0 ? <p className="text-sm text-ink-soft">Ancora nessuna news.</p> : (
          <ul className="divide-y divide-[#f0f0f1]">
            {(recent ?? []).map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2 text-sm">
                <Link className="text-navy hover:underline" href={`/admin/news/${r.id}`}>{r.title}</Link>
                <span className="text-xs text-ink-soft">{r.status === "published" ? "Pubblicato" : "Bozza"} · {new Date(r.updated_at).toLocaleDateString("it-IT")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
