"use client";
import type { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export const inputCls =
  "w-full rounded border border-[#8c97a3] bg-white px-3 py-2 text-[14px] text-ink shadow-inner focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`${inputCls} ${p.className ?? ""}`} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`${inputCls} ${p.className ?? ""}`} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={`${inputCls} ${p.className ?? ""}`} />;

export function Btn({ variant = "primary", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "link" }) {
  const v = {
    primary: "bg-navy text-white hover:bg-navy-dark border-navy",
    secondary: "bg-white text-navy border-navy hover:bg-navy-light",
    danger: "bg-white text-[#b32d2e] border-[#b32d2e] hover:bg-[#fcf0f1]",
    link: "border-transparent bg-transparent text-navy underline px-0 py-0",
  }[variant];
  return <button type="button" {...p} className={`rounded border px-3.5 py-1.5 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${v} ${className}`} />;
}

export function Box({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded border border-[#c3c4c7] bg-white ${className}`}>
      <h2 className="border-b border-[#dcdcde] px-4 py-2.5 text-[13px] font-semibold text-ink">{title}</h2>
      <div className="space-y-3 p-4">{children}</div>
    </section>
  );
}

export function Notice({ kind, children }: { kind: "ok" | "error"; children: ReactNode }) {
  return (
    <div role="status" className={`rounded border-l-4 bg-white px-4 py-2.5 text-[13px] shadow-sm ${kind === "ok" ? "border-[#00a32a]" : "border-[#d63638]"}`}>
      {children}
    </div>
  );
}
