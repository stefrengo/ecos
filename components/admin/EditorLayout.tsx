"use client";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { Notice } from "./ui";

export default function EditorLayout({ heading, backHref, backLabel, notice, dirty, children, side }: {
  heading: string; backHref: string; backLabel: string; notice: { kind: "ok" | "error"; text: string } | null; dirty: boolean; children: ReactNode; side: ReactNode;
}) {
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <Link href={backHref} className="text-[13px] text-navy underline">← {backLabel}</Link>
        <h1 className="text-[23px] font-normal text-ink">{heading}</h1>
      </div>
      {notice && <div className="mb-4"><Notice kind={notice.kind}>{notice.text}</Notice></div>}
      <div className="grid gap-5 xl:grid-cols-[1fr,300px]">
        <div className="space-y-5">{children}</div>
        <aside className="space-y-5">{side}</aside>
      </div>
    </div>
  );
}
