import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import { Icon, scrollToTop } from "./ui";

const R = 29;
const CIRC = 2 * Math.PI * R;

// Desktop: pops in once the visitor starts scrolling. Rotating text ring,
// a pink ring that fills with how far down the page you are, and a glide home.
const BackToTop = () => {
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setShow(window.scrollY > 120);
        setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          key="back-to-top"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.4, y: 40, rotate: -40 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.4, y: 40, rotate: 40 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          whileTap={{ scale: 0.9 }}
          className="group fixed bottom-6 right-6 z-40 hidden h-[92px] w-[92px] focus:outline-none md:block"
          aria-label="Back to top"
          title="Back to top"
        >
          {/* soft halo */}
          <span className="absolute inset-[10px] rounded-full bg-white/80 shadow-lift backdrop-blur-md" />

          {/* rotating text ring */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden="true">
            <defs>
              <path id="totop-ring" d="M50 50 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
            </defs>
            <text className="fill-ink/70 font-jp text-[9px] font-extrabold uppercase" letterSpacing="2.2">
              <textPath href="#totop-ring" textLength="246" lengthAdjust="spacing">
                Back to top ✦ トップへ戻る ✦
              </textPath>
            </text>
          </svg>

          {/* scroll-progress ring */}
          <svg viewBox="0 0 64 64" className="absolute inset-[14px] h-[64px] w-[64px] -rotate-90" aria-hidden="true">
            <circle cx="32" cy="32" r={R} fill="none" stroke="rgba(51,179,174,0.18)" strokeWidth="3" />
            <circle
              cx="32"
              cy="32"
              r={R}
              fill="none"
              stroke="#F2709B"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
              style={{ transition: "stroke-dashoffset 0.2s linear" }}
            />
          </svg>

          {/* the button face */}
          <span className="absolute inset-[21px] grid place-items-center rounded-full bg-gradient-to-br from-aqua-300 to-aqua-500 text-white shadow-pill transition-transform duration-300 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-aqua-300/60">
            <Icon name="arrowUp" className="h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5" strokeWidth={2.8} />
          </span>
          <span className="absolute right-[14px] top-[12px] text-sakura-400 transition-transform duration-500 group-hover:rotate-90" aria-hidden="true">
            <Icon name="sparkle" className="h-3.5 w-3.5" />
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default BackToTop;
