import { useState } from "react";

import { skillIcons, skills } from "../data";
import { SectionWrapper } from "../hoc";
import { Icon, Reveal, SectionHeading } from "./ui";

const categoryIcon = ["server", "code", "mentor", "palette"];
const categoryTint = [
  "from-aqua-300 to-aqua-500",
  "from-sky-300 to-sky-500",
  "from-violet-300 to-violet-500",
  "from-sakura-300 to-sakura-500",
];

// Some icons are hot-linked; if one fails, show its initials instead of a broken image.
const SkillGlyph = ({ icon, className = "h-9 w-9" }) => {
  const [broken, setBroken] = useState(false);
  const label = icon.name || icon.alt;
  if (broken) {
    const initials = label.split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
    return <span className="font-jp text-sm font-extrabold text-aqua-600">{initials}</span>;
  }
  return <img src={icon.src} alt={label} className={`${className} object-contain`} loading="lazy" onError={() => setBroken(true)} />;
};

const TILE = 76; // 64px tile + 12px gap

// Phones: a row drifts sideways forever. With only a handful of icons, the set
// is repeated until one copy is wider than any phone, so the loop never shows a gap.
const IconRow = ({ items, reverse }) => {
  let set = items;
  while (set.length * TILE < 760) set = [...set, ...items];
  return (
    <div className="edge-fade overflow-hidden">
      <div
        className={`flex w-max gap-3 ${reverse ? "animate-marquee-reverse" : "animate-marquee"} hover:[animation-play-state:paused]`}
        style={{ animationDuration: `${Math.round((set.length * TILE) / 30)}s` }}
      >
        {[...set, ...set].map((icon, i) => (
          <a
            key={`${icon.alt}-${i}`}
            href={icon.href}
            target="_blank"
            rel="noreferrer"
            title={icon.name}
            aria-hidden={i >= items.length}
            tabIndex={i >= items.length ? -1 : undefined}
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white shadow-card ring-1 ring-black/5 transition hover:-translate-y-1 hover:ring-aqua-300"
          >
            <SkillGlyph icon={icon} />
          </a>
        ))}
      </div>
    </div>
  );
};

// Wider screens: all ten fit, so they sit still (with a gentle bob) and get names.
const IconGrid = ({ items }) => (
  <ul className="grid grid-cols-5 gap-x-4 gap-y-7 px-6 lg:grid-cols-10">
    {items.map((icon, i) => (
      <li key={icon.alt} className="flex justify-center">
        <a
          href={icon.href}
          target="_blank"
          rel="noreferrer"
          title={icon.name}
          className="group flex flex-col items-center gap-2.5 focus:outline-none"
        >
          <span className="block animate-floaty" style={{ "--r": "0deg", animationDelay: `${-(i % 5) * 0.9}s` }}>
            <span className="grid h-[72px] w-[72px] place-items-center rounded-2xl bg-white shadow-card ring-1 ring-black/5 transition duration-200 group-hover:-translate-y-1 group-hover:rotate-[-4deg] group-hover:shadow-lift group-hover:ring-2 group-hover:ring-aqua-300 group-focus-visible:ring-4 group-focus-visible:ring-aqua-300/60">
              <SkillGlyph icon={icon} className="h-10 w-10" />
            </span>
          </span>
          <span className="text-[13px] font-semibold text-ink-soft transition group-hover:text-ink">{icon.name}</span>
        </a>
      </li>
    ))}
  </ul>
);

const Skills = () => {
  const half = Math.ceil(skillIcons.length / 2);
  return (
    <>
      <SectionHeading
        kicker="スキル · Skills"
        title="Toolbox"
        subtitle=""
      />

      <Reveal id="skills-marquee" className="card scroll-mt-28 rounded-5xl bg-gradient-to-br from-white to-aqua-50 py-6 md:py-8">
        <div className="space-y-3 md:hidden">
          <IconRow items={skillIcons.slice(0, half)} />
          <IconRow items={skillIcons.slice(half)} reverse />
        </div>
        <div className="hidden md:block">
          <IconGrid items={skillIcons} />
        </div>
      </Reveal>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {skills.map((s, i) => (
          <Reveal
            key={s.title}
            delay={i * 0.06}
            id={`skill-${i}`}
            className="card scroll-mt-28 rounded-4xl p-6 transition hover:-translate-y-1 hover:shadow-lift"
          >
            <div className="flex items-center gap-4">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-pill ${categoryTint[i % 4]}`}>
                <Icon name={categoryIcon[i % 4]} className="h-6 w-6" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-ink">{s.title}</h3>
                <p className="text-xs font-medium text-ink-mute">{s.details.length} focus areas</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {s.details.map((d) => (
                <span key={d} className="rounded-full bg-aqua-50 px-3 py-1.5 text-[13px] font-medium text-ink-soft ring-1 ring-aqua-100">
                  {d}
                </span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </>
  );
};

export default SectionWrapper(Skills, "skills");
