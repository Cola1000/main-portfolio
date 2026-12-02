import { motion } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ */
/* Current hero theme (so things outside the banner can follow it)     */
/* ------------------------------------------------------------------ */

export const useMediaQuery = (query) => {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
};

let heroTheme = "teal";
const themeSubs = new Set();
export const setHeroTheme = (t) => {
  if (t === heroTheme) return;
  heroTheme = t;
  themeSubs.forEach((f) => f());
};
const subscribeTheme = (cb) => {
  themeSubs.add(cb);
  return () => themeSubs.delete(cb);
};
export const useHeroTheme = () => useSyncExternalStore(subscribeTheme, () => heroTheme);

/* ------------------------------------------------------------------ */
/* Navigation helpers                                                  */
/* ------------------------------------------------------------------ */

// Our own eased scroll. Browsers drop `behavior: "smooth"` when the OS has
// animations turned off (Windows "Animation effects"), which makes every jump
// a teleport, so the glide is driven by requestAnimationFrame instead.
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let scrollJob = 0;

const scrollTargetFor = (el, block) => {
  if (!el || el.id === "hero") return 0;
  const r = el.getBoundingClientRect();
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 96;
  const top = r.top + window.scrollY;
  if (block === "center" && r.height < window.innerHeight - margin) {
    return top - (window.innerHeight - r.height) / 2 + margin / 4;
  }
  return top - margin;
};

export const smoothScrollTo = (getTarget, onDone) => {
  const job = ++scrollJob;
  const startY = window.scrollY;
  const maxY = () => document.documentElement.scrollHeight - window.innerHeight;
  const clampY = (y) => Math.max(0, Math.min(y, maxY()));
  const firstTarget = clampY(typeof getTarget === "function" ? getTarget() : getTarget);
  const distance = Math.abs(firstTarget - startY);
  if (distance < 2) {
    onDone?.();
    return;
  }
  const duration = Math.min(1300, Math.max(500, 380 + distance * 0.32));
  const t0 = performance.now();

  // the visitor grabbing the wheel / screen cancels the glide
  const cancel = () => {
    scrollJob++;
  };
  const stopListening = () => {
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
  };
  window.addEventListener("wheel", cancel, { passive: true, once: true });
  window.addEventListener("touchstart", cancel, { passive: true, once: true });

  const step = (now) => {
    if (job !== scrollJob) return stopListening();
    const t = Math.min(1, (now - t0) / duration);
    // re-measure every frame so late layout shifts (filters, images) are followed
    const target = clampY(typeof getTarget === "function" ? getTarget() : getTarget);
    window.scrollTo({ top: startY + (target - startY) * easeInOutCubic(t), behavior: "instant" });
    if (t < 1) requestAnimationFrame(step);
    else {
      stopListening();
      onDone?.();
    }
  };
  requestAnimationFrame(step);
};

export const scrollToTop = () => smoothScrollTo(0);

const flash = (el) => {
  el.classList.remove("flash-ring");
  void el.offsetWidth; // restart animation
  el.classList.add("flash-ring");
  setTimeout(() => el.classList.remove("flash-ring"), 1900);
};

// Ask a section to reveal something (e.g. select an experience tab), then
// glide to the element and pulse a ring around it when we arrive.
export const goTo = (targetId, reveal) => {
  if (reveal) window.dispatchEvent(new CustomEvent("rb:reveal", { detail: reveal }));
  // give the section a frame to re-render before measuring
  setTimeout(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const block = targetId === "hero" ? "start" : "center";
    smoothScrollTo(
      () => scrollTargetFor(document.getElementById(targetId) || el, block),
      targetId === "hero" ? undefined : () => flash(document.getElementById(targetId) || el)
    );
  }, reveal ? 80 : 0);
};

export const goToSection = (id) => {
  if (id === "hero") return scrollToTop();
  const el = document.getElementById(id);
  if (el) smoothScrollTo(() => scrollTargetFor(document.getElementById(id) || el, "start"));
};

/* ------------------------------------------------------------------ */
/* Icons (lucide-style strokes, inline so there's no extra dependency) */
/* ------------------------------------------------------------------ */

const paths = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  arrowUp: <><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></>,
  arrowRight: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
  arrowUpRight: <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  pause: <><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" /><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" /></>,
  x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  copy: <><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></>,
  download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  route: <><circle cx="6" cy="19" r="3" /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /><circle cx="18" cy="5" r="3" /></>,
  message: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  sparkle: <path d="M12 2c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" fill="currentColor" stroke="none" />,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>,
  server: <><rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><path d="M7 6.5h.01" /><path d="M7 17.5h.01" /></>,
  code: <><path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" /></>,
  palette: <><circle cx="13.5" cy="6.5" r="1" fill="currentColor" /><circle cx="17.5" cy="10.5" r="1" fill="currentColor" /><circle cx="8.5" cy="7.5" r="1" fill="currentColor" /><circle cx="6.5" cy="12.5" r="1" fill="currentColor" /><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 11c0-5-4.5-9-10-9z" /></>,
  mentor: <><path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /></>,
  github: <><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></>,
  linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>,
  twitter: <path d="M4 4l16 16M20 4 4 20" />,
  instagram: <><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></>,
  youtube: <><path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17" /><path d="m10 15 5-3-5-3z" /></>,
  command: <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />,
  music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
};

export const Icon = ({ name, className = "h-5 w-5", strokeWidth = 2, ...rest }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...rest}
  >
    {paths[name]}
  </svg>
);

/* ------------------------------------------------------------------ */
/* Decorations                                                         */
/* ------------------------------------------------------------------ */

export const Heart = ({ className = "", style, filled = true }) => (
  <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
    <path
      d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.6 5c2.2 0 3.6 1.2 5.4 3.1C13.8 6.2 15.2 5 17.4 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.6}
    />
  </svg>
);

// deterministic pseudo-random so SSR/StrictMode renders match
const rand = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// Twinkling "snow" dots like the reference banner
export const Sparkles = ({ count = 36, seed = 1, className = "" }) => (
  <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => {
      const s = 2 + Math.round(rand(seed + i * 3.1) * 4);
      return (
        <span
          key={i}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{
            left: `${rand(seed + i) * 100}%`,
            top: `${rand(seed + i * 7.7) * 100}%`,
            width: s,
            height: s,
            opacity: 0.6,
            animationDelay: `${rand(seed + i * 1.3) * 3}s`,
            animationDuration: `${2.4 + rand(seed + i * 2.2) * 2.6}s`,
            boxShadow: s > 4 ? "0 0 8px rgba(255,255,255,0.9)" : "none",
          }}
        />
      );
    })}
  </div>
);

/* ------------------------------------------------------------------ */
/* Section heading: "Artwork >" style with a katakana kicker           */
/* ------------------------------------------------------------------ */

export const SectionHeading = ({ kicker, title, subtitle, align = "left", action }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.4 }}
    transition={{ type: "spring", stiffness: 120, damping: 18 }}
    className={`mb-8 flex flex-col gap-2 sm:mb-10 ${
      align === "center" ? "items-center text-center" : "items-start"
    } ${action ? "sm:flex-row sm:items-end sm:justify-between" : ""}`}
  >
    <div className={align === "center" ? "flex flex-col items-center" : ""}>
      {kicker && <p className="kicker mb-2">{kicker}</p>}
      <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && <p className="mt-3 max-w-2xl text-sm text-ink-mute sm:text-base">{subtitle}</p>}
    </div>
    {action}
  </motion.div>
);

export const Reveal = ({ children, delay = 0, className = "", y = 28, as = "div", ...rest }) => {
  const M = motion[as];
  return (
    <M
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ type: "spring", stiffness: 110, damping: 18, delay }}
      className={className}
      {...rest}
    >
      {children}
    </M>
  );
};
