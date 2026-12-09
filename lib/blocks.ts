// Contenuti dell'editor a blocchi: un array JSON di blocchi, salvato su Supabase.

export type Block =
  | { id: string; type: "paragraph"; html: string }
  | { id: string; type: "heading"; level: 2 | 3 | 4; text: string }
  | { id: string; type: "image"; url: string; alt: string; caption: string }
  | { id: string; type: "list"; ordered: boolean; items: string[] }
  | { id: string; type: "quote"; text: string; cite: string }
  | { id: string; type: "button"; label: string; url: string; variant: "primary" | "outline" }
  | { id: string; type: "video"; url: string }
  | { id: string; type: "gallery"; images: { url: string; alt: string }[] }
  | { id: string; type: "separator" };

export type BlockType = Block["type"];

export const blockTypes: { type: BlockType; label: string; icon: string }[] = [
  { type: "paragraph", label: "Paragrafo", icon: "¶" },
  { type: "heading", label: "Titolo", icon: "H" },
  { type: "image", label: "Immagine", icon: "▣" },
  { type: "list", label: "Elenco", icon: "☰" },
  { type: "quote", label: "Citazione", icon: "❝" },
  { type: "button", label: "Pulsante", icon: "▭" },
  { type: "video", label: "Video", icon: "▶" },
  { type: "gallery", label: "Galleria", icon: "▦" },
  { type: "separator", label: "Separatore", icon: "—" },
];

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function newBlock(type: BlockType): Block {
  const id = uid();
  switch (type) {
    case "paragraph": return { id, type, html: "" };
    case "heading": return { id, type, level: 2, text: "" };
    case "image": return { id, type, url: "", alt: "", caption: "" };
    case "list": return { id, type, ordered: false, items: [""] };
    case "quote": return { id, type, text: "", cite: "" };
    case "button": return { id, type, label: "Scopri di più", url: "", variant: "primary" };
    case "video": return { id, type, url: "" };
    case "gallery": return { id, type, images: [] };
    case "separator": return { id, type };
  }
}

export function asBlocks(value: unknown): Block[] {
  return Array.isArray(value) ? (value as Block[]).filter((b) => b && typeof b === "object" && "type" in b) : [];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

const ALLOWED = new Set(["b", "strong", "i", "em", "u", "a", "br", "code", "p", "div", "span", "sup", "sub"]);

// Filtro a lista bianca per l'HTML dei paragrafi: toglie script, attributi e link non sicuri.
export function sanitizeHtml(input: string): string {
  const cleaned = (input || "")
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  return cleaned.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (full, tag: string, attrs: string) => {
    const t = tag.toLowerCase();
    if (!ALLOWED.has(t)) return "";
    if (full.startsWith("</")) return `</${t}>`;
    if (t === "a") {
      const m = attrs.match(/href\s*=\s*("([^"]*)"|'([^']*)')/i);
      const href = (m?.[2] ?? m?.[3] ?? "").trim();
      if (/^(https?:|mailto:|tel:|\/|#)/i.test(href)) {
        const ext = /^https?:/i.test(href);
        return `<a href="${href.replace(/"/g, "&quot;")}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>`;
      }
      return "<a>";
    }
    return `<${t}>`;
  });
}

export function videoEmbed(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      if (b.type === "paragraph") return b.html.replace(/<[^>]+>/g, " ");
      if (b.type === "heading") return b.text;
      if (b.type === "list") return b.items.join(" ");
      if (b.type === "quote") return b.text;
      return "";
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
