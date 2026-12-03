import { useEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

/* A tiny shared audio store so any component (e.g. the "now playing"
   sticker) can show and control the background music. */

let audio = null;
let userPaused = false;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

const getAudio = () => {
  if (!audio && typeof Audio !== "undefined") {
    audio = new Audio(`${import.meta.env.BASE_URL}bgm.mp3`);
    audio.loop = true;
    audio.volume = 1;
    audio.addEventListener("play", emit);
    audio.addEventListener("pause", emit);
  }
  return audio;
};

export const bgm = {
  play: () => {
    userPaused = false;
    getAudio()?.play().catch(() => {});
  },
  pause: () => {
    userPaused = true;
    getAudio()?.pause();
  },
  toggle: () => {
    const a = getAudio();
    if (!a) return;
    if (a.paused) bgm.play();
    else bgm.pause();
  },
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useBgmPlaying = () =>
  useSyncExternalStore(subscribe, () => !!audio && !audio.paused, () => false);

const Music = () => {
  const location = useLocation();

  useEffect(() => {
    const a = getAudio();
    if (!a) return undefined;

    if (location.pathname.includes("/compact")) {
      a.pause();
      return undefined;
    }

    const tryPlay = () => {
      if (!userPaused) a.play().catch(() => {});
    };

    const activated =
      typeof navigator !== "undefined" &&
      navigator.userActivation &&
      (navigator.userActivation.isActive || navigator.userActivation.hasBeenActive);

    if (activated) {
      tryPlay();
      return undefined;
    }

    // Browsers block autoplay until the first interaction.
    const handleInteraction = () => {
      tryPlay();
      cleanup();
    };
    const cleanup = () => {
      document.removeEventListener("click", handleInteraction);
      document.removeEventListener("keydown", handleInteraction);
    };
    document.addEventListener("click", handleInteraction);
    document.addEventListener("keydown", handleInteraction);
    return cleanup;
  }, [location.pathname]);

  return null;
};

export default Music;
