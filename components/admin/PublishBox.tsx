"use client";
import { Btn, Box } from "./ui";

export default function PublishBox({ status, saving, canDelete, onSave, onDelete, viewHref, isNew, extra }: {
  status: "draft" | "published"; saving: boolean; canDelete: boolean; isNew: boolean;
  onSave: (s: "draft" | "published") => void; onDelete: () => void; viewHref?: string; extra?: React.ReactNode;
}) {
  return (
    <Box title="Pubblica">
      <p className="text-[13px] text-ink">Stato: <strong>{status === "published" ? "Pubblicato" : "Bozza"}</strong></p>
      {extra}
      <div className="flex flex-wrap gap-2">
        <Btn variant="secondary" disabled={saving} onClick={() => onSave("draft")}>{status === "published" ? "Passa a bozza" : "Salva bozza"}</Btn>
        <Btn disabled={saving} onClick={() => onSave("published")}>{status === "published" ? "Aggiorna" : "Pubblica"}</Btn>
      </div>
      {viewHref && status === "published" && <a href={viewHref} target="_blank" rel="noopener noreferrer" className="block text-[13px] text-navy underline">Visualizza sul sito ↗</a>}
      {!isNew && canDelete && <Btn variant="danger" onClick={onDelete}>Elimina definitivamente</Btn>}
      {!isNew && !canDelete && <p className="text-xs text-ink-soft">Solo un amministratore può eliminare i contenuti.</p>}
    </Box>
  );
}
