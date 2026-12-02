// Colour themes shared by the hero banner (CSS) and the 3D scene (shaders).
// Each slide picks one; the banner gradient and the water/cube tint cross-fade together.
export const themes = {
  teal: {
    banner: ["#D4F4F2", "#8EDBD7", "#4FC3BF"],
    deep: "#1C8C88",
    mid: "#4FC3BF",
    far: "#A6E6E2",
    glow: "#F0FFFE",
  },
  sky: {
    banner: ["#DCEEFF", "#9CCBF6", "#5EA8EC"],
    deep: "#2B6CB0",
    mid: "#5EA8EC",
    far: "#B6DAFB",
    glow: "#F3F9FF",
  },
  sakura: {
    banner: ["#FFE6EF", "#F9B4CC", "#EE86AE"],
    deep: "#B94B79",
    mid: "#EE86AE",
    far: "#FFCFE0",
    glow: "#FFF4F8",
  },
  lavender: {
    banner: ["#ECE8FF", "#BDB2F7", "#8F81EA"],
    deep: "#5546BC",
    mid: "#8F81EA",
    far: "#D5CEFD",
    glow: "#F7F5FF",
  },
};

export const heroSlides = [
  {
    key: "intro",
    theme: "teal",
    kicker: "ソフトウェアエンジニア · Software Engineer",
    title: "Rhio Bimo",
    body: "I love building clean, scalable systems while blending technology with creativity.",
    cta: { label: "See my work", target: "portfolio" },
  },
  {
    key: "mod",
    theme: "sky",
    kicker: "最新 · Latest role · 2026",
    title: "Ministry of Defense",
    body: "Software Engineer Intern at Pusdatin, building a project management platform that streamlines internal task tracking and reporting.",
    cta: { label: "Read more", target: "experience", reveal: "experience:0" },
  },
  {
    key: "holocure",
    theme: "sakura",
    kicker: "ゲーム開発 · Game Dev",
    title: "HoloCure",
    body: "Ex-developer of HoloCure, a fan-made game based on Hololive characters, inspired by Vampire Survivors.",
    cta: { label: "View on Steam", href: "https://store.steampowered.com/app/2420510/HoloCure__Save_the_Fans/" },
  },
  {
    key: "toon",
    theme: "lavender",
    kicker: "論文 · Research",
    title: "Toon Shading",
    body: "Branch-and-bound spatial pruning that approximates toon shading, with up to 64% less render time and no perceptible loss in quality.",
    cta: { label: "Read the paper", target: "paper-1" },
  },
];
