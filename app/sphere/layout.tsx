import "../globals.css";
import LegacySiteShell from "@/components/LegacySiteShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LegacySiteShell site="sphere">{children}</LegacySiteShell>
      </body>
    </html>
  );
}
