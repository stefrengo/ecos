import type { Metadata } from "next";
import { img } from "@/data/artemis";

export const metadata: Metadata = { title: "About Artemis" };

const workshops: [string, string][] = [
  ["🎬 Cinema Workshop", "Youth create and screen short films exploring identity and emotion."],
  ["📸 Photography Workshop", "Emotional portraits and exhibitions curated by participants."],
  ["✍ Creative Storytelling", "Publication of youth-authored stories and narratives."],
  ["🎭 Theatre Workshop", "Collective performance developed through drama-based methodologies."],
  ["🎨 Street Art Workshop", "Co-created public murals symbolising resilience and community care."],
];

export default function About() {
  return (
    <article className="mx-auto max-w-4xl px-5 py-14">
      <h1 className="font-display text-4xl text-[#0f3d3a]">About Artemis</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img("2026/05/Artemis-v3-DEF-scaled.png")} alt="" className="my-8 h-40 w-auto" />
      <p className="leading-relaxed text-ink-soft">
        ARTEMIS was conceived through collaboration between organisations active in youth
        engagement, mental health and cultural innovation. Partners identified a shared European
        need: structured, inclusive and non-clinical interventions supporting adolescents
        experiencing emotional distress.
      </p>
      <p className="mt-4 leading-relaxed text-ink-soft">
        The project draws inspiration from interdisciplinary research, including WHO findings on
        the role of arts in health, recognising creative expression as a powerful tool for:
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-6 text-ink-soft">
        <li>Emotional regulation</li><li>Trauma processing</li><li>Identity formation</li>
        <li>Peer connection</li><li>Social inclusion</li>
      </ul>
      <p className="mt-4 text-ink-soft">ARTEMIS is aligned with Creative Europe Objective 2 – Innovation.</p>

      <h2 className="mt-12 font-display text-3xl text-[#0f3d3a]">Concept &amp; Methodology</h2>
      {[
        ["1. Art-Based Mental Health Interventions", "Structured creative workshops (cinema, photography, theatre, storytelling, street art)."],
        ["2. Co-Creation & Youth Empowerment", "Young participants are co-authors of their narratives, not passive beneficiaries."],
        ["3. Cross-Sectoral Collaboration", "Artists, therapists, youth workers and researchers work together."],
        ["4. Local Implementation – Shared Standards", "Pilots in Italy, Spain and Greece follow common ethical and pedagogical frameworks."],
        ["5. Continuous Impact Evaluation", "Led by Open Impact using a Theory of Change approach."],
      ].map(([t, d]) => (
        <div key={t} className="mt-5">
          <h3 className="font-display text-xl text-[#157a70]">{t}</h3>
          <p className="mt-1 text-ink-soft">{d}</p>
        </div>
      ))}

      <h2 className="mt-12 font-display text-3xl text-[#0f3d3a]">Structure made of workshops</h2>
      <p className="mt-3 text-ink-soft">Each pilot country implements five creative workshops:</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {workshops.map(([t, d]) => (
          <div key={t} className="rounded-xl2 border border-line p-5">
            <h3 className="font-display text-lg text-[#0f3d3a]">{t}</h3>
            <p className="mt-1 text-sm text-ink-soft">{d}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 font-display text-3xl text-[#0f3d3a]">Impact &amp; Evaluation</h2>
      <p className="mt-3 text-ink-soft">ARTEMIS measures impact across four domains:</p>
      <ul className="mt-3 list-disc space-y-1 pl-6 text-ink-soft">
        <li>Youth empowerment and emotional wellbeing</li>
        <li>Professional competence shift</li>
        <li>Cross-sector network strengthening</li>
        <li>Institutional responsiveness</li>
      </ul>
      <p className="mt-4 text-ink-soft">
        The project includes baseline and endline assessments and produces a Final Impact Report.
      </p>
    </article>
  );
}
