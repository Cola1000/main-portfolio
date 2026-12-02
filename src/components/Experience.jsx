import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import { experiences } from "../data";
import { SectionWrapper } from "../hoc";
import { Icon, SectionHeading } from "./ui";

// The data uses inline white spans (from the dark theme); turn them into highlights.
const toHighlight = (html) =>
  html.replace(/<span[^>]*>/g, '<span class="hl">');

const Logo = ({ exp, className = "" }) => (
  <span
    className={`grid shrink-0 place-items-center overflow-hidden rounded-full ring-2 ring-white ${
      exp.logoBg === "dark" ? "bg-ink" : "bg-white"
    } ${className}`}
  >
    <img src={exp.image} alt="" className="h-[72%] w-[72%] object-contain" loading="lazy" />
  </span>
);

const Experience = () => {
  const [selected, setSelected] = useState(0);
  const exp = experiences[selected];

  useEffect(() => {
    const onReveal = (e) => {
      const m = /^experience:(\d+)$/.exec(String(e.detail));
      if (m) setSelected(Number(m[1]));
    };
    window.addEventListener("rb:reveal", onReveal);
    return () => window.removeEventListener("rb:reveal", onReveal);
  }, []);

  return (
    <>
      <SectionHeading
        kicker="経歴 · Journey"
        title="Experience"
        subtitle="Where I've worked, taught, and built things with others."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
        {/* tabs: pills like the reference's "recent search" list */}
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0" role="tablist" aria-label="Experience">
          {experiences.map((e, i) => {
            const on = i === selected;
            return (
              <button
                key={e.title + e.company_name}
                role="tab"
                aria-selected={on}
                onClick={() => setSelected(i)}
                className={`group flex min-w-[260px] items-center gap-3 rounded-3xl p-3 pr-5 text-left transition-all duration-300 lg:min-w-0 ${
                  on
                    ? "bg-gradient-to-r from-aqua-400 to-steel-400 text-white shadow-pill lg:translate-x-2"
                    : "bg-white text-ink shadow-card hover:-translate-y-0.5 lg:hover:translate-x-1 lg:hover:translate-y-0"
                }`}
              >
                <Logo exp={e} className="h-12 w-12" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-bold">{e.title}</span>
                  <span className={`block truncate text-xs ${on ? "text-white/85" : "text-ink-mute"}`}>
                    {e.company_name}
                  </span>
                </span>
                <span className={`hidden shrink-0 text-[11px] font-semibold sm:block ${on ? "text-white/90" : "text-ink-mute"}`}>
                  {e.date.split(" - ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* detail card */}
        <div id="experience-detail" className="relative scroll-mt-28 rounded-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected}
              initial={{ opacity: 0, y: 16, rotateX: -6 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.3, ease: "easeOut" } }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: "easeIn" } }}
              className="card relative overflow-visible rounded-5xl p-7 pt-9 sm:p-10"
              role="tabpanel"
            >
              {/* die-cut sticker logo */}
              <div className="absolute -top-6 right-6 rotate-[8deg] rounded-[28px] bg-white p-2 shadow-lift sm:-top-8 sm:right-10">
                <Logo exp={exp} className="h-20 w-20 rounded-[22px] ring-0 sm:h-24 sm:w-24" />
              </div>

              <span className="chip">{exp.date}</span>
              <h3 className="mt-4 max-w-[75%] text-2xl font-extrabold leading-tight text-ink sm:text-3xl">{exp.title}</h3>
              <p className="mt-1 max-w-[75%] text-sm font-medium text-aqua-700 sm:text-base">{exp.company_name}</p>

              <ul className="mt-6 space-y-4">
                {exp.details.map((d, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft sm:text-base">
                    <Icon name="sparkle" className="mt-1 h-4 w-4 shrink-0 text-aqua-400" />
                    <span dangerouslySetInnerHTML={{ __html: toHighlight(d) }} />
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex items-center justify-between border-t border-aqua-100 pt-5 text-xs text-ink-mute">
                <span>
                  {selected + 1} / {experiences.length}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelected((s) => (s - 1 + experiences.length) % experiences.length)}
                    className="grid h-9 w-9 rotate-180 place-items-center rounded-full bg-aqua-50 text-aqua-700 transition hover:bg-aqua-400 hover:text-white"
                    aria-label="Previous experience"
                  >
                    <Icon name="arrowRight" className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setSelected((s) => (s + 1) % experiences.length)}
                    className="grid h-9 w-9 place-items-center rounded-full bg-aqua-50 text-aqua-700 transition hover:bg-aqua-400 hover:text-white"
                    aria-label="Next experience"
                  >
                    <Icon name="arrowRight" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
};

export default SectionWrapper(Experience, "experience");
