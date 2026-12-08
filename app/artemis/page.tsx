import Link from "next/link";
import { img } from "@/data/artemis";

const btn =
  "inline-flex items-center rounded-full px-6 py-3 text-[15px] font-semibold transition-colors";

export default function ArtemisHome() {
  return (
    <>
      <section className="bg-[#e6f6f4]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-2">
          <div>
            <h1 className="font-display text-4xl text-[#0f3d3a] sm:text-5xl">ARTEMIS project</h1>
            <h2 className="mt-4 text-xl font-semibold text-[#157a70]">
              Art, Resilience &amp; Therapy for Empowering Mental Wellbeing and Inclusive
              Self-Expression
            </h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/artemis/about-artemis" className={`${btn} bg-[#ff6f61] text-white hover:bg-[#e85a4c]`}>
                Discover the project
              </Link>
              <Link href="/artemis/partnership" className={`${btn} border border-[#157a70] text-[#157a70] hover:bg-white`}>
                Meet the partners
              </Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img("2026/02/online-classroom-02.png")} alt="" className="w-full rounded-xl2" />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2 lg:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img("2026/02/online-classroom-03.png")} alt="" className="w-full rounded-xl2" />
        <div>
          <h2 className="font-display text-3xl text-[#0f3d3a]">Why ARTEMIS?</h2>
          <p className="mt-4 leading-relaxed text-ink-soft">
            Across Europe, adolescent mental wellbeing is under growing pressure. Anxiety,
            depression, trauma-related symptoms and emotional distress are affecting an increasing
            number of young people aged 13–18.
          </p>
          <p className="mt-4 leading-relaxed text-ink-soft">
            Despite this reality, access to youth-friendly, inclusive and stigma-free support
            remains fragmented. Cultural participation and artistic expression – proven to foster
            resilience and emotional regulation – are still underutilised in structured mental
            health support systems.
          </p>
          <p className="mt-4 font-semibold text-[#0f3d3a]">ARTEMIS responds to this gap.</p>
        </div>
      </section>

      <section className="bg-[#f6f6f6] py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 md:grid-cols-3">
          {[
            ["Art-based workshops", "2026/02/online-classroom-03.png"],
            ["Trauma-informed and rights-based methodologies", "2026/02/online-classroom-24.png"],
            ["Collaboration between artists and mental health professionals", "2026/02/online-classroom-19.png"],
          ].map(([t, p]) => (
            <div key={t} className="overflow-hidden rounded-xl2 bg-white shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(p)} alt="" className="h-48 w-full object-cover" />
              <h3 className="p-5 font-display text-xl text-[#0f3d3a]">{t}</h3>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl text-[#0f3d3a]">A Culture-Driven Model for Youth Mental Wellbeing</h2>
        <p className="mt-4 text-ink-soft">ARTEMIS develops and pilots an innovative cross-sectoral model that blends:</p>
        <ul className="mt-4 list-disc space-y-1 pl-6 text-ink-soft">
          <li>Participatory arts</li>
          <li>Therapeutic safeguards</li>
          <li>Digital storytelling</li>
          <li>Youth empowerment</li>
          <li>Evidence-based impact evaluation</li>
        </ul>
        <Link href="/artemis/deliverables" className={`${btn} mt-8 bg-[#157a70] text-white hover:bg-[#0f3d3a]`}>
          Discover ARTEMIS deliverables
        </Link>
      </section>

      <section className="bg-[#e6f6f4] py-14">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <h2 className="font-display text-3xl text-[#0f3d3a]">Get in touch!</h2>
          <p className="mt-3 text-ink-soft">
            Write to us at{" "}
            <a className="font-semibold text-[#157a70] underline" href="mailto:info@ecos-europe.com">
              info@ecos-europe.com
            </a>
          </p>
          {/* [DA FARE] il modulo contatti originale (Name, Email, Message) richiede un backend:
              da ricollegare insieme al form del sito ECOS. */}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <a href="https://culture.ec.europa.eu/creative-europe" target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img("2026/06/banner_creativeeurope.jpg")} alt="Creative Europe" className="mx-auto h-auto max-w-full" />
        </a>
      </section>
    </>
  );
}
