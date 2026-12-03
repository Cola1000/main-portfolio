import { Suspense, lazy, useEffect, useRef } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import {
  BackToTop,
  Compact,
  CompactPortal,
  Contact,
  Experience,
  Hero,
  Music,
  Navbar,
  Papers,
  Portfolio,
  SearchPalette,
  Skills,
} from "./components";
import { Heart, Icon, goToSection, useMediaQuery } from "./components/ui";

// the corner cube pulls in three.js, so it loads on its own
const CubeDock = lazy(() => import("./components/CubeDock"));

// hololive-style outline triangles that float over the lattice
const Triangle = ({ className = "", style }) => (
  <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
    <path d="M50 12 L90 80 L10 80 Z" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
  </svg>
);

const PageBackground = () => {
  const ref = useRef(null);

  // the illustration gets a little stronger once you scroll past the hero
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const t = Math.min(window.scrollY / (window.innerHeight * 0.7), 1);
        ref.current?.style.setProperty("--bd", t.toFixed(3));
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
    <div ref={ref} className="page-bg" aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}faded_backdrop.jpg`} alt="" className="page-backdrop" decoding="async" draggable="false" />
      <Triangle className="absolute left-[4%] top-[18vh] h-24 w-24 animate-floaty text-aqua-300/40" style={{ "--r": "-18deg" }} />
      <Triangle className="absolute left-[44%] top-[9vh] hidden h-12 w-12 animate-floaty text-aqua-300/50 md:block" style={{ "--r": "24deg", animationDelay: "1.5s" }} />
      <Triangle className="absolute right-[6%] top-[70vh] h-16 w-16 animate-floaty text-sakura-300/40" style={{ "--r": "12deg", animationDelay: "0.8s" }} />
      <Triangle className="absolute left-[18%] top-[82vh] hidden h-14 w-14 animate-floaty text-aqua-300/40 md:block" style={{ "--r": "-40deg", animationDelay: "2.2s" }} />
      <Heart filled={false} className="absolute left-[5%] top-[50vh] h-36 w-36 rotate-[-14deg] text-sakura-300/25" />
    </div>
  );
};

const Footer = () => (
  <footer className="mx-auto grid max-w-[1240px] items-center gap-3 px-4 pb-28 pt-6 text-sm text-ink-mute sm:grid-cols-[1fr_auto_1fr] sm:px-6 md:pb-40 lg:px-8">
    <p className="text-center sm:text-left">© 2026 Rhio Bimo P S. All rights reserved.</p>
    <p className="flex items-center justify-center gap-1.5">
      Made with three.js &amp; <Heart className="h-4 w-4 text-sakura-400" />
    </p>
    <button
      onClick={() => goToSection("hero")}
      className="inline-flex items-center gap-1.5 justify-self-center font-semibold text-ink-soft hover:text-ink sm:justify-self-end"
    >
      Back to top
      <Icon name="arrowUp" className="h-4 w-4" />
    </button>
  </footer>
);

const DesktopFloaters = () => {
  const wide = useMediaQuery("(min-width: 768px)");
  if (!wide) return null;
  return (
    <>
      <Suspense fallback={null}>
        <CubeDock />
      </Suspense>
      <BackToTop />
    </>
  );
};

const Home = () => (
  <div className="relative min-h-screen overflow-x-clip">
    <PageBackground />
    <Navbar />
    <main>
      <Hero />
      <Portfolio />
      <Experience />
      <Skills />
      <Papers />
      <Contact />
    </main>
    <Footer />
    <DesktopFloaters />
    <SearchPalette />
  </div>
);

const AppContent = () => (
  <>
    <Music />
    <CompactPortal />
    <Routes>
      <Route path="/compact" element={<Compact />} />
      <Route path="/*" element={<Home />} />
    </Routes>
  </>
);

// "/main-portfolio/" on GitHub Pages, "/" in Docker; no trailing slash so "/main-portfolio" also matches
const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

const App = () => (
  <BrowserRouter basename={basename} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <AppContent />
  </BrowserRouter>
);

export default App;
