import { useState } from "react";

import { papers } from "../data";
import { SectionWrapper } from "../hoc";
import { Icon, Reveal, SectionHeading } from "./ui";

const accent = [
  { bar: "from-aqua-300 to-aqua-500", chip: "bg-aqua-50 text-aqua-700 ring-aqua-200" },
  { bar: "from-violet-300 to-violet-500", chip: "bg-violet-50 text-violet-700 ring-violet-200" },
  { bar: "from-sky-300 to-sky-500", chip: "bg-sky-50 text-sky-700 ring-sky-200" },
  { bar: "from-sakura-300 to-sakura-500", chip: "bg-sakura-100 text-sakura-500 ring-sakura-300" },
];

const PaperCard = ({ paper, index }) => {
  const [open, setOpen] = useState(false);
  const a = accent[index % accent.length];
  // the chip shows `label` when a paper has one, otherwise its first tag
  const chip = paper.label || paper.tags[0];
  const tags = paper.label ? paper.tags : paper.tags.slice(1);
  const extraTags = tags.length - 4;

  return (
    <Reveal
      delay={(index % 2) * 0.08}
      id={`paper-${index}`}
      className="card relative flex scroll-mt-28 flex-col overflow-hidden rounded-4xl p-6 transition hover:-translate-y-1 hover:shadow-lift sm:p-7"
    >
      <span className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${a.bar}`} />
      <div className="flex items-center justify-between gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${a.chip}`}>{chip}</span>
        <span className="text-xs font-medium text-ink-mute">{paper.date}</span>
      </div>

      <h3 className="mt-4 text-lg font-bold leading-snug text-ink sm:text-xl">{paper.title}</h3>

      <p className={`mt-3 text-sm leading-relaxed text-ink-soft ${open ? "" : "line-clamp-4"}`}>{paper.description}</p>
      <button
        onClick={() => setOpen((o) => !o)}
        className="mt-1 self-start text-xs font-semibold text-aqua-600 hover:text-aqua-700"
        aria-expanded={open}
      >
        {open ? "Show less" : "Read abstract"}
      </button>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {tags.slice(0, 4).map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
        {extraTags > 0 && <span className="chip">+{extraTags}</span>}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        {paper.links.map((l, i) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className={i === 0 ? "pill-solid" : "pill-outline py-1.5"}
          >
            {l.label}
            <Icon name={l.label === "Demo" ? "play" : "arrowUpRight"} className="h-4 w-4" strokeWidth={2.4} />
          </a>
        ))}
      </div>
    </Reveal>
  );
};

const Papers = () => (
  <>
    <SectionHeading
      kicker="論文 · Writing"
      title="Papers & Stories"
      subtitle="Papers challenge our theory; writing them challenges our clarity."
    />
    <div className="grid gap-6 md:grid-cols-2">
      {papers.map((p, i) => (
        <PaperCard key={p.title} paper={p} index={i} />
      ))}
    </div>
  </>
);

export default SectionWrapper(Papers, "papers");
