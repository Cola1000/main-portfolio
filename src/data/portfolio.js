import {
  time_tracking_app,
  ricing,
  eduplore,
  mbn,
  fractals,
  holocure
} from "../assets";

export const portfolio = [
  {
    name: "Time Tracking App",
    tags: ["Svelte", "FastAPI", "Python"],
    categories: ["web"],
    description:
      "An offline Toggl-inspired time tracking app built with Svelte and Python FastAPI, designed to help users monitor and manage their productivity effectively.",
    image: time_tracking_app,
    href: "https://github.com/Cola1000/time_tracking_app",
  },
  {
    name: "Eduplore",
    tags: ["Web Platform", "Education"],
    categories: ["web"],
    description:
      "A platform to ease the transfer of informaion, mainly scholarship, among students ranging from Middle School all the way to Postgraduate in Indonesia.",
    image: eduplore,
    href: "https://github.com/L4mbads/8_Eduplore"
  },
  {
    name: "Mini Bitcoin Network Simulator",
    tags: ["Python", "P2P", "Proof-of-Work"],
    categories: ["systems"],
    description:
      "A mini bitcoin network using Python. Implements basic bitcoin functionalities including transaction creation, block mining, proof-of-work with configurable difficulty, and peer-to-peer networking.",
    image: mbn
  },
  {
    name: "Mandelbrot and Julia Set maker",
    tags: ["C++", "SDL", "Parallelism"],
    categories: ["systems", "creative"],
    description:
      "A basic C++ program that uses SDL and parallelism to create Mandelbrot fractals and Julia sets.",
    image: fractals,
    href: "https://github.com/Cola1000/SeleksiSister23Cola/tree/main/Mandelbrotttt",
  },
  {
    name: "Arch Linux Ricing",
    tags: ["Linux", "Shell", "Desktop"],
    categories: ["systems", "creative"],
    description:
      "A showcase and download script of my custom Arch Linux desktop environment configuration.",
    image: ricing,
    href: "https://github.com/Cola1000/Ricing"
  },
  {
    name: "HoloCure",
    tags: ["Game Dev", "Hololive"],
    categories: ["creative"],
    description:
      "Ex-Developer of Holocure. A fan-made game based on Hololive characters, inspired by Vampire Survivors.",
    image: holocure,
    href: "https://store.steampowered.com/app/2420510/HoloCure__Save_the_Fans/"
  },
];
