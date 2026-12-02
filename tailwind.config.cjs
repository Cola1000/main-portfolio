module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  mode: "jit",
  theme: {
    extend: {
      colors: {
        // legacy names (kept so nothing else breaks)
        primary: "#F3FAFA",
        secondary: "#F0EFEB",
        tertiary: "#0D3056",
        quaternary: "#1689C8",

        // pastel-anime palette
        ink: {
          DEFAULT: "#14263A",
          soft: "#3B5068",
          mute: "#6B7F93",
        },
        aqua: {
          50: "#EFFBFA",
          100: "#D7F5F3",
          200: "#B2EBE8",
          300: "#84DCD8",
          400: "#55CAC5",
          500: "#33B3AE",
          600: "#25918E",
          700: "#227472",
          800: "#1F5D5C",
        },
        sakura: {
          100: "#FFE4EE",
          300: "#FFB3C9",
          400: "#FF8FB1",
          500: "#F2709B",
        },
        steel: {
          400: "#5E86A0",
          500: "#4A6077",
          600: "#3C4F63",
          700: "#2F3F50",
        },
      },
      fontFamily: {
        sans: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
        jp: ['"M PLUS Rounded 1c"', "Poppins", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 30px -14px rgba(20, 38, 58, 0.28), 0 2px 6px -2px rgba(20, 38, 58, 0.06)",
        lift: "0 22px 44px -18px rgba(20, 38, 58, 0.35), 0 4px 10px -4px rgba(20, 38, 58, 0.08)",
        pill: "0 6px 16px -8px rgba(31, 93, 92, 0.55)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      screens: {
        xs: "450px",
        "3xl": "2160px",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.25", transform: "scale(0.8)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0) rotate(var(--r, 0deg))" },
          "50%": { transform: "translateY(-10px) rotate(var(--r, 0deg))" },
        },
        spin: {
          to: { transform: "rotate(360deg)" },
        },
        eq: {
          "0%, 100%": { transform: "scaleY(0.3)" },
          "50%": { transform: "scaleY(1)" },
        },
        dash: {
          from: { transform: "scaleX(0)" },
          to: { transform: "scaleX(1)" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        "marquee-reverse": "marquee 40s linear infinite reverse",
        twinkle: "twinkle 3s ease-in-out infinite",
        floaty: "floaty 4.5s ease-in-out infinite",
        "spin-slow": "spin 6s linear infinite",
        eq: "eq 0.9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
