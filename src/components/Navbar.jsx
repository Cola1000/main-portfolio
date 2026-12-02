import { motion } from "framer-motion";
import { useEffect, useState } from "react";

import { links, navLinks } from "../data";
import { openSearch } from "./Search";
import { Icon, goToSection } from "./ui";

const SECTION_IDS = [...navLinks.map((n) => n.id), "contact"];

const useActiveSection = () => {
  const [active, setActive] = useState("hero");
  useEffect(() => {
    const els = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
};

const Navbar = () => {
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-white/75 shadow-[0_8px_30px_-20px_rgba(20,38,58,0.5)] backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
          {/* left: search */}
          <div className="flex items-center gap-2.5 justify-self-start">
            <button
              onClick={() => openSearch()}
              className="icon-btn bg-aqua-400 hover:bg-aqua-500"
              title="Search (Ctrl + K)"
              aria-label="Search the site"
            >
              <Icon name="search" className="h-5 w-5" strokeWidth={2.4} />
            </button>
          </div>

          {/* centre: tabs */}
          <ul className="hidden items-center gap-1 md:flex lg:gap-3">
            {navLinks.map((nav) => (
              <li key={nav.id}>
                <a
                  href={`#${nav.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goToSection(nav.id);
                  }}
                  className={`relative block px-3 py-2 text-[15px] font-semibold transition-colors lg:text-base ${
                    active === nav.id ? "text-ink" : "text-ink-mute hover:text-ink"
                  }`}
                >
                  {nav.title}
                  {active === nav.id && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-3 -bottom-0.5 h-[3px] rounded-full bg-ink"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          {/* right: conversion CTAs */}
          <div className="flex items-center gap-2.5 justify-self-end">
            <a href={links.cv} target="_blank" rel="noopener noreferrer" className="pill-outline hidden py-1.5 sm:inline-flex">
              Résumé
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                goToSection("contact");
              }}
              className={`pill-solid py-2 ${active === "contact" ? "ring-4 ring-aqua-200" : ""}`}
            >
              Let&apos;s talk
            </a>
          </div>
        </nav>
      </header>

      {/* mobile floating tab bar */}
      <nav
        className="fixed inset-x-3 bottom-3 z-50 md:hidden"
        aria-label="Section navigation"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto flex max-w-md items-center justify-between rounded-full bg-white/90 px-3 py-2 shadow-lift ring-1 ring-black/5 backdrop-blur-xl">
          {[
            { id: "hero", icon: "home", label: "Home" },
            { id: "portfolio", icon: "grid", label: "Work" },
            { id: "search", icon: "search", label: "Search" },
            { id: "experience", icon: "route", label: "Journey" },
            { id: "contact", icon: "message", label: "Contact" },
          ].map((t) =>
            t.id === "search" ? (
              <li key={t.id}>
                <button
                  onClick={() => openSearch()}
                  className="-mt-7 grid h-14 w-14 place-items-center rounded-full bg-aqua-400 text-white shadow-pill ring-4 ring-white"
                  aria-label="Search the site"
                >
                  <Icon name="search" className="h-6 w-6" strokeWidth={2.4} />
                </button>
              </li>
            ) : (
              <li key={t.id}>
                <button
                  onClick={() => goToSection(t.id)}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
                    active === t.id ? "text-aqua-600" : "text-ink-mute"
                  }`}
                  aria-label={t.label}
                >
                  <Icon name={t.icon} className="h-5 w-5" />
                  {t.label}
                </button>
              </li>
            )
          )}
        </ul>
      </nav>
    </>
  );
};

export default Navbar;
