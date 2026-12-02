import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const openCompact = () => window.dispatchEvent(new CustomEvent("rb:compact"));

// Listens for "rb:compact" and plays a soft bloom before switching to /compact.
const CompactPortal = () => {
  const [flash, setFlash] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    const onOpen = () => {
      setFlash(true);
      timer = setTimeout(() => {
        navigate("/compact");
        window.scrollTo(0, 0);
        setFlash(false);
      }, 1100);
    };
    window.addEventListener("rb:compact", onOpen);
    return () => {
      window.removeEventListener("rb:compact", onOpen);
      clearTimeout(timer);
    };
  }, [navigate]);

  return (
    <AnimatePresence>
      {flash && (
        <motion.div
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 12, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeIn" }}
          className="pointer-events-none fixed inset-0 z-[9999]"
          style={{
            background: "radial-gradient(circle, #ffffff 0%, #ffffff 35%, rgba(132,220,216,0.6) 55%, transparent 70%)",
            transformOrigin: "center center",
          }}
        />
      )}
    </AnimatePresence>
  );
};

export default CompactPortal;
