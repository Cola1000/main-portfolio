import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { experiences, links, papers, portfolio, skillIcons, skills } from "../data";
import { openCompact } from "./CompactPortal";
import { Icon, goTo } from "./ui";

/* ------------------------------------------------------------------ */
/* public API                                                           */
/* ------------------------------------------------------------------ */

export const openSearch = (query = "") =>
  window.dispatchEvent(new CustomEvent("rb:search", { detail: { query } }));

export const POPULAR_SEARCHES = [
  "distributed systems",
  "holocure",
  "toon shading",
  "kubernetes",
  "arch linux",
];

const RECENT_KEY = "rb-recent-searches";
const recentListeners = new Set();
let recentCache = null;

const readRecent = () => {
  if (recentCache) return recentCache;
  try {
    recentCache = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    recentCache = [];
  }
  return recentCache;
};

const pushRecent = (q) => {
  const query = q.trim().toLowerCase();
  if (query.length < 2) return;
  recentCache = [query, ...readRecent().filter((x) => x !== query)].slice(0, 5);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentCache));
  } catch {
    /* private mode */
  }
  recentListeners.forEach((l) => l());
};

export const useRecentSearches = () =>
  useSyncExternalStore(
    (fn) => {
      recentListeners.add(fn);
      return () => recentListeners.delete(fn);
    },
    readRecent,
    () => []
  );

/* ------------------------------------------------------------------ */
/* index                                                                */
/* ------------------------------------------------------------------ */

const strip = (s) => s.replace(/<[^>]+>/g, "");

const buildIndex = () => [
  ...portfolio.map((p, i) => ({
    type: "Project",
    title: p.name,
    subtitle: p.description,
    keywords: [...(p.tags || []), ...(p.categories || [])].join(" "),
    image: p.image,
    target: `project-${i}`,
    reveal: `project:${i}`,
  })),
  ...experiences.map((e, i) => ({
    type: "Journey",
    title: e.title,
    subtitle: `${e.company_name} · ${e.date}`,
    body: e.details.map(strip).join(" "),
    image: e.image,
    imageDark: e.logoBg === "dark",
    target: "experience-detail",
    reveal: `experience:${i}`,
  })),
  ...papers.map((p, i) => ({
    type: p.label || "Paper",
    title: p.title,
    subtitle: p.date,
    body: p.description,
    keywords: [p.label, ...p.tags].filter(Boolean).join(" "),
    target: `paper-${i}`,
    icon: "book",
  })),
  ...skills.map((s, i) => ({
    type: "Skill",
    title: s.title,
    subtitle: s.details.join(" · "),
    target: `skill-${i}`,
    icon: "sparkle",
  })),
  ...skillIcons.map((s) => ({
    type: "Tech",
    title: s.name || s.alt.charAt(0).toUpperCase() + s.alt.slice(1),
    subtitle: "In my toolbox",
    image: s.src,
    target: "skills-marquee",
    weight: 0.6,
  })),
  { type: "Action", title: "Email Rhio", subtitle: links.email, keywords: "contact hire message mail talk", icon: "mail", run: () => (window.location.href = `mailto:${links.email}`) },
  { type: "Action", title: "Open CV (PDF)", subtitle: "Download the full résumé", keywords: "resume cv download pdf hire", icon: "download", run: () => window.open(links.cv, "_blank", "noopener") },
  { type: "Action", title: "Compact CV mode", subtitle: "One-page, print-friendly view", keywords: "resume cv compact print recruiter", icon: "file", run: () => openCompact() },
  { type: "Action", title: "GitHub", subtitle: "github.com/cola1000", keywords: "code repos source", icon: "github", run: () => window.open(links.github, "_blank", "noopener") },
  { type: "Action", title: "Get in touch", subtitle: "Jump to the contact section", keywords: "contact hire message talk", icon: "message", target: "contact-card" },
];

const search = (index, query) => {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  return index
    .map((item) => {
      const title = item.title.toLowerCase();
      const sub = (item.subtitle || "").toLowerCase();
      const kw = (item.keywords || "").toLowerCase();
      const body = (item.body || "").toLowerCase();
      let score = 0;
      for (const t of tokens) {
        if (title.startsWith(t)) score += 6;
        else if (title.includes(t)) score += 4;
        else if (kw.includes(t)) score += 3;
        else if (sub.includes(t)) score += 2;
        else if (body.includes(t)) score += 1;
        else return null; // every token must match somewhere
      }
      return { ...item, score: score * (item.weight || 1) };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
};

const typeColor = {
  Project: "bg-aqua-50 text-aqua-700 ring-aqua-200",
  Journey: "bg-sky-50 text-sky-700 ring-sky-200",
  Paper: "bg-violet-50 text-violet-700 ring-violet-200",
  "Creative Writing": "bg-sakura-100 text-sakura-500 ring-sakura-300",
  Skill: "bg-amber-50 text-amber-700 ring-amber-200",
  Tech: "bg-slate-50 text-slate-600 ring-slate-200",
  Action: "bg-sakura-100 text-sakura-500 ring-sakura-300",
};

/* ------------------------------------------------------------------ */
/* component                                                            */
/* ------------------------------------------------------------------ */

const Thumb = ({ item }) => {
  if (item.image) {
    return (
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl ring-1 ring-black/5 ${
          item.imageDark ? "bg-ink" : "bg-aqua-50"
        }`}
      >
        <img
          src={item.image}
          alt=""
          className={item.type === "Project" ? "h-full w-full object-cover" : "h-7 w-7 object-contain"}
          loading="lazy"
        />
      </span>
    );
  }
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-aqua-50 text-aqua-600 ring-1 ring-aqua-100">
      <Icon name={item.icon || "search"} className="h-5 w-5" />
    </span>
  );
};

const SearchPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const recent = useRecentSearches();
  const index = useMemo(buildIndex, []);
  const results = useMemo(() => search(index, query), [index, query]);

  const openRef = useRef(false);
  openRef.current = open;

  const close = useCallback(() => setOpen(false), []);

  // global open triggers
  useEffect(() => {
    const show = (q = "") => {
      setQuery(q);
      setActive(0);
      setOpen(true);
    };
    const onOpen = (e) => show(e.detail?.query || "");
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName || "");
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        if (openRef.current) setOpen(false);
        else show();
      }
    };
    window.addEventListener("rb:search", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("rb:search", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (item) => {
    if (!item) return;
    if (query.trim()) pushRecent(query);
    setOpen(false);
    setTimeout(() => {
      if (item.run) item.run();
      else goTo(item.target, item.reveal);
    }, 60);
  };

  const onInputKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") {
      close();
    }
  };

  const suggestions = recent.length ? recent : POPULAR_SEARCHES;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-start justify-center px-3 pt-[10vh] sm:pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && close()}
          role="dialog"
          aria-modal="true"
          aria-label="Search the site"
        >
          <div className="absolute inset-0 -z-10 bg-ink/30 backdrop-blur-sm" onClick={close} />
          <motion.div
            initial={{ y: -16, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="w-full max-w-2xl overflow-hidden rounded-4xl bg-white shadow-lift ring-1 ring-black/5"
          >
            <div className="flex items-center gap-3 border-b border-aqua-100 px-5 py-4">
              <Icon name="search" className="h-5 w-5 text-aqua-500" />
              <input
                ref={inputRef}
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKey}
                placeholder="Search projects, papers, roles, tech…"
                className="flex-1 bg-transparent text-base text-ink placeholder:text-ink-mute/70 focus:outline-none"
                aria-label="Search"
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls="search-results"
                aria-activedescendant={results.length ? `sr-${active}` : undefined}
              />
              <kbd className="hidden rounded-lg bg-aqua-50 px-2 py-1 text-[11px] font-semibold text-aqua-700 sm:block">
                Esc
              </kbd>
              <button onClick={close} className="grid h-8 w-8 place-items-center rounded-full text-ink-mute hover:bg-aqua-50 sm:hidden" aria-label="Close search">
                <Icon name="x" className="h-4 w-4" />
              </button>
            </div>

            <div ref={listRef} id="search-results" role="listbox" className="max-h-[60vh] overflow-y-auto p-3">
              {!query.trim() && (
                <div className="p-2">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-mute">
                    {recent.length ? "Recent searches" : "Popular searches"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => setQuery(s)}
                        className="inline-flex items-center gap-2 rounded-full bg-aqua-50 px-4 py-2 text-sm font-medium text-aqua-700 ring-1 ring-aqua-200 transition hover:bg-aqua-400 hover:text-white"
                      >
                        <Icon name="search" className="h-3.5 w-3.5" />
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-widest text-ink-mute">Quick actions</p>
                  <div className="grid gap-1">
                    {index
                      .filter((i) => i.type === "Action")
                      .map((item) => (
                        <button
                          key={item.title}
                          onClick={() => choose(item)}
                          className="flex items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-aqua-50"
                        >
                          <Thumb item={item} />
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink">{item.title}</span>
                            <span className="block truncate text-xs text-ink-mute">{item.subtitle}</span>
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {query.trim() && results.length === 0 && (
                <div className="px-4 py-10 text-center">
                  <p className="font-semibold text-ink">No matches for “{query}”</p>
                  <p className="mt-1 text-sm text-ink-mute">Try “distributed”, “python”, or “paper”.</p>
                </div>
              )}

              {results.map((item, i) => (
                <button
                  key={`${item.type}-${item.title}-${i}`}
                  id={`sr-${i}`}
                  data-idx={i}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(item)}
                  className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${
                    i === active ? "bg-aqua-50 ring-1 ring-aqua-200" : ""
                  }`}
                >
                  <Thumb item={item} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{item.title}</span>
                    {item.subtitle && <span className="block truncate text-xs text-ink-mute">{item.subtitle}</span>}
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${typeColor[item.type]}`}>
                    {item.type}
                  </span>
                  {i === active && <Icon name="arrowRight" className="hidden h-4 w-4 shrink-0 text-aqua-500 sm:block" />}
                </button>
              ))}
            </div>

            <div className="hidden items-center gap-4 border-t border-aqua-100 bg-aqua-50/50 px-5 py-2.5 text-[11px] text-ink-mute sm:flex">
              <span><kbd className="font-semibold text-ink-soft">↑↓</kbd> navigate</span>
              <span><kbd className="font-semibold text-ink-soft">Enter</kbd> open</span>
              <span className="ml-auto">
                <kbd className="font-semibold text-ink-soft">Ctrl</kbd>/<kbd className="font-semibold text-ink-soft">⌘</kbd> +{" "}
                <kbd className="font-semibold text-ink-soft">K</kbd> anywhere
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchPalette;
