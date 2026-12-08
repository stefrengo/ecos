import type { Metadata } from "next";
import Link from "next/link";
import "../globals.css";
import { artemisNav, artemisLogo, euLogo, euDisclaimer } from "@/data/artemis";

// Sottosito Artemis: layout radice proprio (nessun header/footer ECOS),
// URL identici a ecos-europe.com/artemis. Copia del WordPress originale.
export const metadata: Metadata = {
  title: { default: "Artemis | Art, Resilience and Therapy", template: "%s | Artemis" },
  description:
    "ARTEMIS: Art, Resilience & Therapy for Empowering Mental Wellbeing and Inclusive Self-Expression. Creative Europe project.",
};

export default function ArtemisLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-ink">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
            <Link href="/artemis">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={artemisLogo} alt="Artemis" className="h-14 w-auto" />
            </Link>
            <nav aria-label="Artemis" className="flex flex-wrap gap-1 text-sm font-semibold">
              {artemisNav.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  className="rounded-full px-4 py-2 text-ink-soft hover:bg-[#e6f6f4] hover:text-[#157a70]"
                >
                  {i.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-20 bg-[#0f3d3a] text-white">
          <div className="mx-auto max-w-6xl px-5 py-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={euLogo} alt="Co-funded by the European Union" className="h-14 w-auto" />
            <p className="mt-4 max-w-3xl text-xs leading-relaxed text-white/70">{euDisclaimer}</p>
            <p className="mt-6 text-xs text-white/60">
              ©Copyright 2026 Artemis Project | Website designed and developed by Stefano Orengo
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
