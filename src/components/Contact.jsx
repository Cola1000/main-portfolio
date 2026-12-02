import { motion } from "framer-motion";
import { useState } from "react";

import { links } from "../data";
import { SectionWrapper } from "../hoc";
import { Heart, Icon, Sparkles } from "./ui";

const socials = [
  { label: "GitHub", href: links.github, icon: "github" },
  { label: "LinkedIn", href: links.linkedin, icon: "linkedin" },
  { label: "X", href: links.x, icon: "twitter" },
  { label: "Instagram", href: links.instagram, icon: "instagram" },
  { label: "YouTube", href: links.youtube, icon: "youtube" },
];

const Envelope = () => (
  <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="env" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#d7f5f3" />
      </linearGradient>
    </defs>
    <rect x="20" y="40" width="180" height="120" rx="18" fill="url(#env)" stroke="#14263A" strokeWidth="4" />
    <path d="M24 52 110 112 196 52" fill="none" stroke="#14263A" strokeWidth="4" strokeLinejoin="round" />
    <path d="M24 152 86 98M196 152 134 98" stroke="#14263A" strokeWidth="4" strokeLinecap="round" opacity=".35" />
    <path d="M110 128s-16-10-20-19c-3-7 1-14 8-14 5 0 8 3 12 7 4-4 7-7 12-7 7 0 11 7 8 14-4 9-20 19-20 19z" fill="#F2709B" stroke="#14263A" strokeWidth="3" />
    <path d="M182 14c.8 5 2.8 7 8 8-5.2 1-7.2 3-8 8-.8-5-2.8-7-8-8 5.2-1 7.2-3 8-8z" fill="#ffffff" />
    <path d="M30 12c.6 3.6 2 5 5.6 5.6-3.6.6-5 2-5.6 5.6-.6-3.6-2-5-5.6-5.6 3.6-.6 5-2 5.6-5.6z" fill="#ffffff" />
  </svg>
);

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = links.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      id="contact-card"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: "spring", stiffness: 90, damping: 18 }}
      className="relative scroll-mt-28 overflow-hidden rounded-[32px] shadow-lift"
      style={{ background: "linear-gradient(105deg, #D4F4F2 0%, #8EDBD7 48%, #4FC3BF 100%)" }}
    >
      <svg className="absolute bottom-0 left-0 h-[70%] w-[70%]" viewBox="0 0 600 330" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70 C 150 20, 300 40, 420 150 S 560 300, 600 330 L0 330 Z" fill="white" fillOpacity="0.28" />
      </svg>
      <Sparkles count={34} seed={42} />

      <div className="relative grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:p-14">
        <div>
          <p className="font-jp text-xs font-extrabold uppercase tracking-[0.2em] text-ink/60">連絡 · Contact</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
            If the work makes sense, <br className="hidden sm:block" />
            we can talk.
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink/80 sm:text-base">
            My work sits between <b>technology</b>, <b>creativity</b>, and <b>innovation</b>. When a project needs{" "}
            <b>clarity</b>, <b>structure</b>, and <b>passion</b>, I am available.
          </p>

          {/* email field + copy */}
          <div className="mt-7 flex max-w-xl flex-col gap-2 rounded-3xl bg-white/80 p-2 shadow-card backdrop-blur sm:flex-row sm:items-center">
            <span className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2">
              <Icon name="mail" className="h-5 w-5 shrink-0 text-aqua-600" />
              <span className="truncate font-semibold text-ink">{links.email}</span>
            </span>
            <div className="flex gap-2">
              <button onClick={copy} className="pill-outline flex-1 py-2 sm:flex-none" aria-live="polite">
                <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
                {copied ? "Copied!" : "Copy"}
              </button>
              <a href={`mailto:${links.email}`} className="pill-solid flex-1 bg-ink py-2.5 hover:bg-steel-700 sm:flex-none">
                Say hi
                <Icon name="arrowRight" className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-card transition hover:-translate-y-1 hover:bg-ink hover:text-white"
              >
                <Icon name={s.icon} className="h-5 w-5" />
              </a>
            ))}
            <a href={links.cv} target="_blank" rel="noopener noreferrer" className="pill ml-1 bg-white py-2.5 text-ink shadow-card hover:-translate-y-1">
              <Icon name="download" className="h-4 w-4" />
              CV (PDF)
            </a>
          </div>
        </div>

        <div className="relative mx-auto hidden h-64 w-72 lg:block" aria-hidden="true">
          <div className="absolute inset-0 animate-floaty" style={{ "--r": "-6deg" }}>
            <Envelope />
          </div>
          <Heart className="absolute -right-2 top-2 h-10 w-10 animate-floaty text-sakura-400" style={{ "--r": "12deg", animationDelay: ".8s" }} />
          <Heart className="absolute -left-4 bottom-6 h-6 w-6 animate-floaty text-white" style={{ "--r": "-10deg", animationDelay: "1.6s" }} />
        </div>
      </div>
    </motion.div>
  );
};

export default SectionWrapper(Contact, "contact");
