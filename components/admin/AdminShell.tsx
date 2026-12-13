"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type Item = { label: string; href: string; icon: string; admin?: boolean; sub?: { label: string; href: string }[] };

const MENU: Item[] = [
  { label: "Bacheca", href: "/admin", icon: "⌂" },
  { label: "News", href: "/admin/news", icon: "✎", sub: [{ label: "Tutte le news", href: "/admin/news" }, { label: "Aggiungi news", href: "/admin/news/new" }] },
  { label: "Pagine", href: "/admin/pages", icon: "▤", sub: [{ label: "Tutte le pagine", href: "/admin/pages" }, { label: "Aggiungi pagina", href: "/admin/pages/new" }] },
  { label: "Progetti", href: "/admin/projects", icon: "◈", sub: [{ label: "Tutti i progetti", href: "/admin/projects" }, { label: "Aggiungi progetto", href: "/admin/projects/new" }] },
  { label: "Media", href: "/admin/media", icon: "▣" },
  { label: "Linee guida social", href: "/admin/social", icon: "✉", admin: true },
  { label: "Utenti", href: "/admin/users", icon: "☻", admin: true },
  { label: "Il mio profilo", href: "/admin/profile", icon: "⚙" },
];

export default function AdminShell({ user, children }: { user: { email: string; name: string; role: "admin" | "editor" }; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/admin" ? path === "/admin" : path === h || path.startsWith(h + "/"));
  const logout = async () => { await supabaseBrowser().auth.signOut(); router.replace("/login"); router.refresh(); };

  return (
    <div className="min-h-screen bg-[#f0f2f4] text-ink">
      <header className="fixed inset-x-0 top-0 z-40 flex h-12 items-center justify-between bg-[#0a1d33] px-3 text-[13px] text-white">
        <div className="flex items-center gap-3">
          <button type="button" className="px-2 text-xl md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/ecos-logo.png" alt="" className="h-6 w-auto rounded bg-white px-1" />
            <span className="hidden sm:inline">ECOS — Area riservata</span>
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="ml-2 opacity-80 hover:opacity-100">Visualizza il sito ↗</a>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden opacity-80 sm:inline">Ciao, <strong>{user.name || user.email}</strong> · {user.role === "admin" ? "Amministratore" : "Editor"}</span>
          <button type="button" onClick={logout} className="rounded border border-white/30 px-2.5 py-1 hover:bg-white/10">Esci</button>
        </div>
      </header>

      <nav aria-label="Menu admin" className={`fixed bottom-0 left-0 top-12 z-30 w-56 overflow-y-auto bg-navy-dark py-3 text-[14px] text-white transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <ul>
          {MENU.filter((m) => !m.admin || user.role === "admin").map((m) => {
            const on = active(m.href);
            return (
              <li key={m.href}>
                <Link href={m.href} onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 border-l-4 px-4 py-2.5 hover:bg-navy ${on ? "border-pink bg-navy font-semibold" : "border-transparent"}`}>
                  <span aria-hidden="true" className="w-4 text-center opacity-80">{m.icon}</span>{m.label}
                </Link>
                {on && m.sub && (
                  <ul className="bg-[#0a1d33] py-1">
                    {m.sub.map((s) => (
                      <li key={s.href}><Link href={s.href} onClick={() => setOpen(false)} className={`block py-1.5 pl-12 pr-3 text-[13px] hover:text-white ${path === s.href ? "font-semibold text-white" : "text-white/70"}`}>{s.label}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <main className="px-4 pb-16 pt-16 md:ml-56 md:px-8">{children}</main>
    </div>
  );
}
