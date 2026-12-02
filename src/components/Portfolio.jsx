import { AnimatePresence, motion } from "framer-motion";
import { forwardRef, useEffect, useRef, useState } from "react";

import { portfolio } from "../data";
import { SectionWrapper } from "../hoc";
import { Icon, SectionHeading, goToSection } from "./ui";

const PAGE_SIZE = 6;

const FILTERS = [
  { id: "all", label: "All" },
  { id: "systems", label: "Systems" },
  { id: "web", label: "Web" },
  { id: "creative", label: "Creative" },
];

const linkLabel = (href) => {
  if (!href) return null;
  if (href.includes("github.com")) return "GitHub";
  if (href.includes("steampowered")) return "Steam";
  return "Open";
};

const ProjectCard = forwardRef(({ project, index }, outerRef) => {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, mx: 50, my: 50, on: false });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({ x: (0.5 - py) * 8, y: (px - 0.5) * 10, mx: px * 100, my: py * 100, on: true });
  };

  const label = linkLabel(project.href);

  return (
    <motion.article
      ref={outerRef}
      layout
      id={`project-${index}`}
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 140, damping: 20 }}
      className="scroll-mt-28 rounded-4xl [perspective:1000px]"
    >
      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={() => setTilt((t) => ({ ...t, x: 0, y: 0, on: false }))}
        className="card group relative flex h-full flex-col p-3 transition-[transform,box-shadow] duration-200 ease-out hover:shadow-lift"
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transformStyle: "preserve-3d" }}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-aqua-50">
          <img
            src={project.image}
            alt={`${project.name} screenshot`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 flex gap-1.5">
            {(project.categories || []).map((c) => (
              <span key={c} className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-ink backdrop-blur">
                {c}
              </span>
            ))}
          </span>
          {/* cursor-following sheen */}
          <span
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.on ? 1 : 0,
              background: `radial-gradient(420px circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.35), transparent 45%)`,
            }}
          />
        </div>

        <div className="flex flex-1 flex-col px-2 pb-2 pt-4" style={{ transform: "translateZ(30px)" }}>
          <h3 className="text-lg font-bold leading-snug text-ink sm:text-xl">{project.name}</h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{project.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(project.tags || []).map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>
          {label && (
            <div className="mt-auto pt-4">
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-aqua-600 transition-all hover:gap-2.5 hover:text-aqua-700"
              >
                View on {label}
                <Icon name="arrowUpRight" className="h-4 w-4" strokeWidth={2.6} />
              </a>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
});

ProjectCard.displayName = "ProjectCard";

const Pager = ({ page, pages, total, onPage }) => {
  const from = page * PAGE_SIZE + 1;
  const to = Math.min(total, (page + 1) * PAGE_SIZE);
  const arrow = "grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-card ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:bg-aqua-400 hover:text-white disabled:pointer-events-none disabled:opacity-35";
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2.5" aria-label="Project pages">
      <button className={arrow} onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Previous page">
        <Icon name="chevronLeft" className="h-5 w-5" strokeWidth={2.8} />
      </button>
      {Array.from({ length: pages }, (_, i) => (
        <button
          key={i}
          onClick={() => onPage(i)}
          aria-current={i === page ? "page" : undefined}
          aria-label={`Page ${i + 1}`}
          className={`h-11 min-w-[44px] rounded-full px-3 text-sm font-bold transition ${
            i === page ? "bg-ink text-white shadow-pill" : "bg-white text-ink-soft shadow-card hover:-translate-y-0.5 hover:text-ink"
          }`}
        >
          {String(i + 1).padStart(2, "0")}
        </button>
      ))}
      <button className={arrow} onClick={() => onPage(page + 1)} disabled={page === pages - 1} aria-label="Next page">
        <Icon name="chevronRight" className="h-5 w-5" strokeWidth={2.8} />
      </button>
      <span className="w-full text-center text-xs font-semibold text-ink-mute sm:ml-2 sm:w-auto">
        {from}–{to} of {total}
      </span>
    </nav>
  );
};

const Portfolio = () => {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);

  // search jumps to a project: make sure it isn't filtered out and its page is showing
  useEffect(() => {
    const onReveal = (e) => {
      const m = /^project:(\d+)$/.exec(String(e.detail));
      if (!m) return;
      setFilter("all");
      setPage(Math.floor(Number(m[1]) / PAGE_SIZE));
    };
    window.addEventListener("rb:reveal", onReveal);
    return () => window.removeEventListener("rb:reveal", onReveal);
  }, []);

  const visible = portfolio
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => filter === "all" || (p.categories || []).includes(filter));
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const shown = visible.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  const changeFilter = (f) => {
    setFilter(f);
    setPage(0);
  };

  const turnPage = (next) => {
    setPage(Math.max(0, Math.min(next, pages - 1)));
    const section = document.getElementById("portfolio");
    if (section && section.getBoundingClientRect().top < 0) goToSection("portfolio");
  };

  return (
    <>
      <SectionHeading
        kicker="作品 · Works"
        title="Projects"
        subtitle="Things I've built, from peer-to-peer networks to fan games. Hover to tilt; filter by what you care about."
        action={
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => changeFilter(f.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  filter === f.id ? "bg-ink text-white shadow-pill" : "bg-white text-ink-soft shadow-card hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map(({ p, i }) => (
            <ProjectCard key={p.name} project={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      {pages > 1 && <Pager page={current} pages={pages} total={visible.length} onPage={turnPage} />}
    </>
  );
};

export default SectionWrapper(Portfolio, "portfolio");
