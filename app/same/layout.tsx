import "../globals.css";
import LegacySiteShell from "@/components/LegacySiteShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LegacySiteShell site="same">{children}</LegacySiteShell>
      </body>
    </html>
  );
}
