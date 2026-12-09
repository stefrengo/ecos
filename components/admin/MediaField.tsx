"use client";
import { useState } from "react";
import MediaPicker from "./MediaPicker";
import { Btn } from "./ui";

export default function MediaField({ label, value, onChange }: { label: string; value: string | null; onChange: (url: string | null) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="mb-1 text-[13px] font-semibold text-ink">{label}</p>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mb-2 aspect-[16/9] w-full rounded border border-[#dcdcde] object-cover" />
      ) : null}
      <div className="flex gap-3">
        <Btn variant="link" onClick={() => setOpen(true)}>{value ? "Cambia immagine" : "Imposta immagine"}</Btn>
        {value && <Btn variant="link" className="!text-[#b32d2e]" onClick={() => onChange(null)}>Rimuovi</Btn>}
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={(i) => onChange(i[0].url)} />
    </div>
  );
}
