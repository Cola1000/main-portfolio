import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";

import { heroSlides, themes } from "../data";
import Bento from "./Bento";
import { Heart, Icon, Sparkles, goTo, setHeroTheme } from "./ui";

// three.js is heavy: load the 3D scene after the banner copy has painted
const WaterRippleCanvas = lazy(() => import("./WaterRipple"));

const SLIDE_MS = 7000;
const WIPE_S = 0.8;
const N = heroSlides.length;
const wrap = (i) => (i + N) % N;

const gradient = (i) => {
  const [a, b, c] = themes[heroSlides[i].theme].banner;
  return `linear-gradient(105deg, ${a} 0%, ${b} 48%, ${c} 100%)`;
};

// Slanted anime "eyecatch" wipe. p: 0..1, dir +1 sweeps in from the right, -1 from the left.
const SLANT = 14;
const wipe = (p, dir) => {
  if (dir > 0) {
    const top = (1 - p) * (100 + SLANT);
    return `polygon(${top}% 0, 130% 0, 130% 100%, ${top - SLANT}% 100%)`;
  }
  const bottom = p * (100 + SLANT);
  return `polygon(-30% 0, ${bottom - SLANT}% 0, ${bottom}% 100%, -30% 100%)`;
};

const copyVariants = {
  enter: (d) => ({ opacity: 0, x: d * 56 }),
  center: { opacity: 1, x: 0 },
  exit: (d) => ({ opacity: 0, x: d * -56 }),
};

const SlideCta = ({ cta }) => {
  const cls =
    "pointer-events-auto group inline-flex items-center gap-2 border-b-[3px] border-ink pb-1 text-sm font-bold text-ink transition-all hover:gap-3 sm:text-base";
  if (cta.href) {
    return (
      <a href={cta.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {cta.label}
        <Icon name="arrowUpRight" className="h-4 w-4" strokeWidth={2.6} />
      </a>
    );
  }
  return (
    <button onClick={() => goTo(cta.target, cta.reveal)} className={cls}>
      {cta.label}
      <Icon name="arrowRight" className="h-4 w-4" strokeWidth={2.6} />
    </button>
  );
};

const HeroBanner = () => {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0); // restarts the progress bar
  const [bg, setBg] = useState({ base: 0, incoming: null });
  const slide = heroSlides[index];

  const indexRef = useRef(0);
  const bgRef = useRef(bg);
  const wipeAnim = useRef(null);
  const swipe = useRef(null);
  const lastSwipe = useRef(0);
  const blendRef = useRef({ to: null, t: 0 }); // live colour blend for the 3D scene while swiping

  const progress = useMotionValue(0);
  const wipeDir = useMotionValue(1);
  const clip = useTransform([progress, wipeDir], ([p, d]) => wipe(p, d));
  const leadClip = useTransform([progress, wipeDir], ([p, d]) => wipe(Math.min(1, p + 0.12 * Math.sin(Math.PI * p)), d));
  const dragX = useMotionValue(0);
  const copyX = useTransform(dragX, (v) => v * 0.35);
  const copyOpacity = useTransform(dragX, (v) => 1 - Math.min(Math.abs(v) / 420, 0.55));

  const setBgState = useCallback((next) => {
    bgRef.current = next;
    setBg(next);
  }, []);

  // sweep the banner colour over to slide `to`, starting from progress `from`
  const runWipe = useCallback(
    (to, d, from = 0) => {
      wipeAnim.current?.stop();
      const cur = bgRef.current;
      const base = cur.incoming != null && cur.incoming !== to ? cur.incoming : cur.base;
      wipeDir.set(d);
      setBgState({ base, incoming: to });
      progress.set(from);
      wipeAnim.current = animate(progress, 1, {
        duration: WIPE_S * (1 - from) + 0.15,
        ease: [0.7, 0, 0.3, 1],
        onComplete: () => setBgState({ base: to, incoming: null }),
      });
    },
    [progress, wipeDir, setBgState]
  );

  const go = useCallback(
    (target, d, from = 0) => {
      const to = wrap(target);
      if (to === indexRef.current) return;
      const direction = d ?? (to > indexRef.current ? 1 : -1);
      indexRef.current = to;
      setDir(direction);
      setIndex(to);
      setCycle((c) => c + 1);
      runWipe(to, direction, from);
    },
    [runWipe]
  );

  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => go(index + 1, 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, paused, cycle, go]);

  useEffect(() => setHeroTheme(slide.theme), [slide.theme]);

  /* ---- touch swipe: the next colour follows your finger ---- */
  const onPointerDown = (e) => {
    if (e.pointerType === "mouse") return;
    swipe.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      axis: null,
      w: e.currentTarget.offsetWidth,
      to: null,
      d: 0,
      p: 0,
    };
  };

  const onPointerMove = (e) => {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      s.axis = Math.abs(dx) > Math.abs(dy) * 1.1 ? "x" : "y";
      if (s.axis === "y") {
        swipe.current = null; // let the page scroll
        return;
      }
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setPaused(true);
      if (bgRef.current.incoming != null) {
        wipeAnim.current?.stop();
        setBgState({ base: indexRef.current, incoming: null });
      }
    }
    const d = dx < 0 ? 1 : -1; // swipe left = next
    const to = wrap(indexRef.current + d);
    if (to !== s.to) {
      s.to = to;
      s.d = d;
      wipeDir.set(d);
      setBgState({ base: indexRef.current, incoming: to });
    }
    s.p = Math.min(Math.abs(dx) / (s.w * 0.8), 1);
    progress.set(s.p);
    dragX.set(dx);
    blendRef.current = { to: heroSlides[to].theme, t: s.p };
  };

  const endSwipe = (e) => {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    swipe.current = null;
    if (s.axis !== "x") return;
    lastSwipe.current = performance.now();
    const speed = Math.abs(e.clientX - s.x) / Math.max(e.timeStamp - s.t, 1); // px per ms
    animate(dragX, 0, { type: "spring", stiffness: 260, damping: 28 });
    blendRef.current = { to: null, t: 0 };
    if (s.to != null && e.type !== "pointercancel" && (s.p > 0.2 || speed > 0.5)) {
      go(s.to, s.d, s.p);
    } else if (s.to != null) {
      wipeAnim.current?.stop();
      wipeAnim.current = animate(progress, 0, {
        duration: 0.35,
        ease: "easeOut",
        onComplete: () => setBgState({ base: bgRef.current.base, incoming: null }),
      });
    }
    setPaused(false);
  };

  return (
    <div
      className="relative h-[700px] touch-pan-y xs:h-[660px] md:h-[440px]"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endSwipe}
      onPointerCancel={endSwipe}
      onClickCapture={(e) => {
        // a swipe that ends on a link shouldn't also follow it
        if (performance.now() - lastSwipe.current < 350) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(indexRef.current + 1, 1);
        if (e.key === "ArrowLeft") go(indexRef.current - 1, -1);
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Highlights"
    >
      {/* background layers (clipped to the card) */}
      <div className="absolute inset-0 overflow-hidden rounded-[32px] shadow-lift">
        <div className="absolute inset-0" style={{ background: gradient(bg.base) }} />
        {bg.incoming != null && (
          <>
            {/* a white light-band leads the wipe */}
            <motion.div className="absolute inset-0 bg-white/70" style={{ clipPath: leadClip }} />
            <motion.div className="absolute inset-0" style={{ background: gradient(bg.incoming), clipPath: clip }} />
          </>
        )}
        {/* lighter wave on the left, like the reference */}
        <svg className="absolute bottom-0 left-0 h-[75%] w-[75%] md:w-[60%]" viewBox="0 0 600 330" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C 150 20, 300 40, 420 150 S 560 300, 600 330 L0 330 Z" fill="white" fillOpacity="0.28" />
          <path d="M0 150 C 140 110, 260 150, 340 230 S 460 330, 500 330 L0 330 Z" fill="white" fillOpacity="0.18" />
        </svg>
        <Sparkles count={46} seed={7} />
      </div>

      {/* the 3D scene: on desktop it breaks out above the card */}
      <Suspense fallback={null}>
        <WaterRippleCanvas
          theme={slide.theme}
          blendRef={blendRef}
          className="hero-canvas absolute inset-x-0 bottom-0 h-[330px] md:h-auto md:top-[-140px]"
        />
      </Suspense>

      {/* hearts drifting near her */}
      <div className="pointer-events-none absolute right-[19%] top-[300px] hidden md:top-[-46px] md:block" aria-hidden="true">
        <Heart className="h-12 w-12 animate-floaty text-sakura-400 drop-shadow-[0_4px_10px_rgba(242,112,155,0.45)]" style={{ "--r": "-12deg" }} />
      </div>
      <div className="pointer-events-none absolute right-[16%] top-[340px] hidden md:top-[-6px] md:block" aria-hidden="true">
        <Heart className="h-6 w-6 animate-floaty text-sakura-400" style={{ "--r": "14deg", animationDelay: "1.2s" }} />
      </div>

      {/* copy */}
      <div className="pointer-events-none relative z-10 flex h-full flex-col overflow-hidden rounded-[32px] p-7 sm:p-10 md:w-[54%] md:pr-0 lg:pl-14">
        <div className="mb-4 flex items-center gap-2 sm:mb-6">
          <span className="font-jp text-2xl font-extrabold leading-none text-sakura-500 [text-shadow:0_2px_0_#fff,0_-1px_0_#fff,1px_0_0_#fff,-1px_0_0_#fff]">
            リオ
          </span>
          <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-bold tracking-[0.25em] text-sakura-500">
            RHIO · BIMO
          </span>
        </div>

        <motion.div className="relative" style={{ x: copyX, opacity: copyOpacity }}>
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={slide.key}
              custom={dir}
              variants={copyVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: "easeOut" }}
              aria-live="polite"
            >
              <p className="font-jp text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/60 sm:text-xs">
                {slide.kicker}
              </p>
              <h1 className="mt-2 text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-[4.2rem]">
                {slide.title}
              </h1>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/80 sm:text-base lg:text-[17px]">
                {slide.body}
              </p>
              <div className="mt-5 flex max-w-md md:justify-end">
                <SlideCta cta={slide.cta} />
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* prev / next arrows (desktop) */}
      {[-1, 1].map((d) => (
        <button
          key={d}
          onClick={() => go(indexRef.current + d, d)}
          className={`group absolute top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-card ring-1 ring-black/5 backdrop-blur transition duration-200 hover:scale-110 hover:bg-aqua-400 hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-aqua-300/60 md:grid ${
            d < 0 ? "-left-6" : "-right-6"
          }`}
          aria-label={d < 0 ? "Previous slide" : "Next slide"}
        >
          <Icon
            name={d < 0 ? "chevronLeft" : "chevronRight"}
            className={`h-5 w-5 transition-transform ${d < 0 ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`}
            strokeWidth={2.8}
          />
        </button>
      ))}

      {/* carousel dashes */}
      <div className="absolute bottom-5 left-7 z-10 flex items-center gap-2.5 sm:left-10 lg:left-14">
        {heroSlides.map((s, i) => (
          <button
            key={s.key}
            onClick={() => go(i)}
            className="group py-2"
            aria-label={`Show slide ${i + 1}: ${s.title}`}
            aria-current={i === index}
          >
            <span
              className={`relative block h-[5px] overflow-hidden rounded-full transition-all duration-500 ${
                i === index ? "w-14 bg-white/50" : "w-9 bg-ink/20 group-hover:bg-ink/40"
              }`}
            >
              {i === index && (
                <span
                  key={cycle}
                  className="absolute inset-0 origin-left rounded-full bg-white"
                  style={{
                    animation: paused ? "none" : `dash ${SLIDE_MS}ms linear forwards`,
                    transform: paused ? "scaleX(1)" : undefined,
                  }}
                />
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

const Hero = () => (
  <section id="hero" className="relative mx-auto w-full max-w-[1240px] px-4 pt-[92px] sm:px-6 md:pt-[200px] lg:px-8">
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }}>
      <HeroBanner />
    </motion.div>
    <Bento />
  </section>
);

export default Hero;
