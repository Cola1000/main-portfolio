import { Canvas } from "@react-three/fiber";
import { motion } from "framer-motion";
import { Suspense, useEffect, useState } from "react";

import { themes } from "../data";
import { openCompact } from "./CompactPortal";
import { useHeroTheme } from "./ui";
import { ToonCube, useThemeUniforms } from "./WaterRipple";

const DockScene = ({ theme, hovered }) => {
  const u = useThemeUniforms(theme);
  return <ToonCube u={u} position={[0, 0, 0]} glowSize={2.3} bubble={false} interactive={false} hovered={hovered} />;
};

// Desktop: the toon cube floats in the bottom-left corner of the page and
// opens the compact CV. Its colours follow the hero carousel.
const CubeDock = () => {
  const theme = useHeroTheme();
  const [hovered, setHovered] = useState(false);
  const [nearTop, setNearTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setNearTop(window.scrollY < 240);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showBubble = hovered || nearTop;
  const t = themes[theme] || themes.teal;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.9, type: "spring", stiffness: 170, damping: 15 }}
      className="pointer-events-none fixed bottom-3 left-3 z-40 h-[136px] w-[136px]"
    >
      {/* a little pool of the slide colour, so the white glow, ring and flare read on the pale page */}
      <span
        className="absolute inset-[6px] rounded-full transition-[background] duration-700"
        style={{ background: `radial-gradient(circle, ${t.mid} 0%, ${t.mid}d9 30%, ${t.banner[1]}80 52%, transparent 70%)` }}
      />
      <span
        className="absolute inset-[22px] rounded-full border-2 border-dashed opacity-60 animate-spin-slow"
        style={{ borderColor: t.deep }}
      />
      <Canvas
        linear
        flat
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.4], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
        style={{ pointerEvents: "none", background: "transparent" }}
      >
        <Suspense fallback={null}>
          <DockScene theme={theme} hovered={hovered} />
        </Suspense>
      </Canvas>

      {/* round hit area over the cube (the glow around it stays click-through) */}
      <button
        onClick={openCompact}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="pointer-events-auto absolute left-1/2 top-1/2 h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-aqua-300/60"
        aria-label="Open compact CV"
        title="Open compact CV"
      />

      <span
        className={`pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-ink shadow-card transition-all duration-300 ${
          showBubble ? "opacity-100" : "translate-y-2 opacity-0"
        } ${hovered ? "scale-110" : ""}`}
        aria-hidden="true"
      >
        {hovered ? "Open compact CV ✦" : "click me ✦"}
      </span>
    </motion.div>
  );
};

export default CubeDock;
