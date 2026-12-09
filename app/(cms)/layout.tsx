import type { Metadata } from "next";
import "../globals.css";

// Area riservata: layout radice separato dal sito pubblico, mai indicizzato.
export const metadata: Metadata = {
  title: { default: "Area riservata — ECOS", template: "%s — Area riservata ECOS" },
  robots: { index: false, follow: false },
};

export default function CmsRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
