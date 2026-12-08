import type { Metadata } from "next";
import { deliverables } from "@/data/artemis";

export const metadata: Metadata = { title: "Deliverables" };

export default function Deliverables() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="font-display text-4xl text-[#0f3d3a]">Deliverables</h1>
      <h2 className="mt-8 font-display text-2xl text-[#157a70]">Full list</h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {deliverables.map((d) => {
          const card = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.image} alt="" className="h-44 w-full object-cover" />
              <h3 className="p-4 font-display text-lg text-[#0f3d3a]">{d.title}</h3>
            </>
          );
          return d.pdf ? (
            <a key={d.title} href={d.pdf} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded-xl2 border border-line shadow-card hover:border-[#157a70]">
              {card}
            </a>
          ) : (
            <div key={d.title} className="overflow-hidden rounded-xl2 border border-line">{card}</div>
          );
        })}
      </div>
    </div>
  );
}
