import { motion } from "framer-motion";

import { portfolio } from "../data";
import { openCompact } from "./CompactPortal";
import { bgm, useBgmPlaying } from "./Music";
import { POPULAR_SEARCHES, openSearch, useRecentSearches } from "./Search";
import { Icon, goTo, goToSection } from "./ui";

const featured = ["HoloCure", "Mandelbrot and Julia Set maker"]
  .map((name) => portfolio.findIndex((p) => p.name === name))
  .filter((i) => i >= 0);

const featuredCaption = {
  HoloCure: { title: "HoloCure", pos: "30% center" },
  "Mandelbrot and Julia Set maker": { title: "Fractals", pos: "left center" },
};

const pillStyles = [
  "bg-aqua-200 text-aqua-800 hover:bg-aqua-300",
  "bg-aqua-400 text-white hover:bg-aqua-500",
  "bg-steel-400 text-white hover:bg-steel-500",
  "bg-steel-600 text-white hover:bg-steel-700",
];

const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 18 } },
};

/* ---------------- column 1: projects ---------------- */
const ProjectsColumn = () => (
  <motion.div variants={item} className="flex flex-col">
    <button
      onClick={() => goToSection("portfolio")}
      className="group mb-3 flex items-center gap-1 self-start text-xl font-bold text-ink"
    >
      Projects
      <Icon name="chevronRight" className="h-5 w-5 transition-transform group-hover:translate-x-1" strokeWidth={2.8} />
    </button>
    <div className="grid flex-1 grid-cols-2 gap-3">
      {featured.map((i) => {
        const p = portfolio[i];
        const cap = featuredCaption[p.name];
        return (
          <button
            key={p.name}
            onClick={() => goTo(`project-${i}`, `project:${i}`)}
            className="group relative min-h-[190px] overflow-hidden rounded-3xl shadow-card ring-4 ring-white transition-transform duration-300 hover:-translate-y-1 hover:rotate-[-1deg]"
            aria-label={`Open project ${p.name}`}
          >
            <img
              src={p.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              style={{ objectPosition: cap.pos }}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-aqua-800/85 via-aqua-700/20 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-3 text-left">
              <span className="block text-sm font-bold text-white [text-shadow:0_1px_2px_rgba(20,38,58,0.55),0_0_10px_rgba(20,38,58,0.35)]">
                {cap.title}
              </span>
            </span>
          </button>
        );
      })}
    </div>
    <button
      onClick={() => goToSection("portfolio")}
      className="mt-3 rounded-2xl bg-white py-3 text-base font-bold text-ink shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
    >
      View More
    </button>
  </motion.div>
);

/* ---------------- column 2: searches ---------------- */
const SearchColumn = () => {
  const recent = useRecentSearches();
  const list = (recent.length ? recent : POPULAR_SEARCHES).slice(0, 4);
  return (
    <motion.div variants={item} className="flex flex-col">
      <h3 className="mb-3 text-xl font-bold text-ink">{recent.length ? "Recent Search" : "Popular Search"}</h3>
      <div className="flex flex-1 flex-col justify-between gap-2.5">
        {list.map((q, i) => (
          <button
            key={q}
            onClick={() => openSearch(q)}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-[13px] font-medium shadow-pill transition hover:-translate-y-0.5 ${pillStyles[i]}`}
          >
            <Icon name="search" className="h-4 w-4 shrink-0" strokeWidth={2.4} />
            <span className="truncate">{q}</span>
          </button>
        ))}
        <button
          onClick={() => openSearch()}
          className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left text-[13px] font-medium text-ink shadow-card ring-1 ring-black/5 transition hover:-translate-y-0.5"
        >
          <Icon name="search" className="h-4 w-4 shrink-0" strokeWidth={2.4} />
          <span className="flex-1 truncate">Search everything…</span>
          <kbd className="hidden rounded-md bg-aqua-50 px-1.5 py-0.5 text-[10px] font-bold text-aqua-700 lg:block">Ctrl K</kbd>
        </button>
      </div>
    </motion.div>
  );
};

/* ---------------- column 3: stickers ---------------- */
const Vinyl = ({ playing }) => (
  <span
    className={`relative block h-[72px] w-[72px] rounded-full shadow-card ${playing ? "animate-spin-slow" : ""}`}
    style={{
      background:
        "repeating-radial-gradient(circle at center, #2f3f50 0 2px, #3c4f63 2px 4px), #2f3f50",
    }}
  >
    <span className="absolute inset-[24px] rounded-full bg-gradient-to-br from-sakura-300 to-aqua-300 ring-2 ring-white/80" />
    <span className="absolute inset-[33px] rounded-full bg-white" />
    <span className="absolute left-[14px] top-[10px] h-3 w-6 rotate-[-30deg] rounded-full bg-white/25 blur-[1px]" />
  </span>
);

const StickerColumn = () => {
  const playing = useBgmPlaying();
  return (
    <motion.div variants={item} className="grid grid-cols-2 gap-5 pt-2 sm:self-start lg:grid-cols-1 lg:self-stretch lg:pt-0">
      {/* music sticker */}
      <div className="relative">
        <button
          onClick={bgm.toggle}
          className="absolute -left-2 -top-2 z-10 grid h-10 w-10 place-items-center rounded-full bg-aqua-400 text-white shadow-pill ring-4 ring-[#f3fafa] transition hover:scale-110"
          aria-label={playing ? "Pause background music" : "Play background music"}
        >
          <Icon name={playing ? "pause" : "play"} className="h-4 w-4" />
        </button>
        <div
          onClick={bgm.toggle}
          className="card flex h-full min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl p-4 transition hover:-translate-y-0.5 hover:rotate-[1deg] hover:shadow-lift"
        >
          <Vinyl playing={playing} />
          <div className="flex items-end gap-[3px]" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((b) => (
              <span
                key={b}
                className={`block w-[3px] origin-bottom rounded-full bg-aqua-400 ${playing ? "animate-eq" : ""}`}
                style={{ height: 12, animationDelay: `${b * 0.12}s`, transform: playing ? undefined : "scaleY(0.3)" }}
              />
            ))}
          </div>
          <span className="text-[11px] font-semibold text-ink-mute">{playing ? "now playing ♪" : "play the BGM"}</span>
        </div>
      </div>

      {/* CV sticker */}
      <div className="relative">
        <button
          onClick={openCompact}
          className="absolute -left-2 -top-2 z-10 grid h-10 w-10 place-items-center rounded-full bg-steel-500 text-white shadow-pill ring-4 ring-[#f3fafa] transition hover:scale-110"
          aria-label="Open compact CV"
        >
          <Icon name="arrowUpRight" className="h-4 w-4" strokeWidth={2.6} />
        </button>
        <div
          onClick={openCompact}
          className="card flex h-full min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl p-4 transition hover:-translate-y-0.5 hover:rotate-[-1deg] hover:shadow-lift"
        >
          <span className="relative block h-[74px] w-[58px] rotate-[-6deg] rounded-lg bg-white shadow-card ring-1 ring-aqua-100">
            <span className="absolute left-2 top-2 h-3 w-3 rounded-full bg-aqua-300" />
            <span className="absolute left-6 right-2 top-2.5 h-1 rounded bg-ink/70" />
            <span className="absolute left-6 right-4 top-[15px] h-1 rounded bg-ink/25" />
            {[26, 33, 40, 47, 54, 61].map((y, k) => (
              <span key={y} className="absolute left-2 h-[3px] rounded bg-ink/15" style={{ top: y, right: k % 2 ? 14 : 8 }} />
            ))}
            <span className="absolute -right-2 -top-2 text-sakura-400">
              <Icon name="sparkle" className="h-4 w-4" />
            </span>
          </span>
          <span className="text-[11px] font-semibold text-ink-mute">1-page CV</span>
        </div>
      </div>
    </motion.div>
  );
};

/* ---------------- column 4: "The X" cards ---------------- */
const Planet = () => (
  <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
    <circle cx="24" cy="25" r="11" fill="#84DCD8" stroke="#14263A" strokeWidth="2" />
    <path d="M17 21c3 2 8 2 13-1" stroke="#14263A" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".5" />
    <ellipse cx="24" cy="26" rx="20" ry="6" fill="none" stroke="#14263A" strokeWidth="2" transform="rotate(-18 24 26)" strokeDasharray="34 6 200" />
    <path d="M38 6c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4z" fill="#F2709B" />
    <circle cx="9" cy="38" r="1.6" fill="#55CAC5" />
  </svg>
);

const RoleCard = ({ glyph, title, text, onClick }) => (
  <button
    onClick={onClick}
    className="card group flex items-center gap-4 rounded-3xl p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lift"
  >
    <span className="grid h-14 w-14 shrink-0 place-items-center">{glyph}</span>
    <span className="min-w-0">
      <span className="flex items-center gap-1 text-[17px] font-bold text-ink">
        {title}
        <Icon name="chevronRight" className="h-4 w-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" strokeWidth={2.8} />
      </span>
      <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-soft">{text}</span>
    </span>
  </button>
);

const RolesColumn = () => (
  <motion.div variants={item} className="flex flex-col justify-between gap-3">
    <RoleCard
      glyph={<span className="numeral text-[44px]">{String(portfolio.length).padStart(2, "0")}</span>}
      title="The Builder"
      text="Projects shipped, from fractal renderers to a fan-made game."
      onClick={() => goToSection("portfolio")}
    />
    <RoleCard
      glyph={
        <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-aqua-300 to-aqua-500 text-white ring-4 ring-aqua-100">
          <Icon name="mentor" className="h-6 w-6" />
        </span>
      }
      title="The Mentor"
      text="Lab assistant guiding 140+ students through distributed systems."
      onClick={() => goTo("experience-detail", "experience:1")}
    />
    <RoleCard
      glyph={<Planet />}
      title="The Writer"
      text="Papers on 3D rendering, plus a self-written isekai light novel."
      onClick={() => goToSection("papers")}
    />
  </motion.div>
);

const Bento = () => (
  <motion.div
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.15 }}
    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
    className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_0.72fr_1.35fr] lg:gap-5"
  >
    <ProjectsColumn />
    <SearchColumn />
    <StickerColumn />
    <RolesColumn />
  </motion.div>
);

export default Bento;
