import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        aila: {
          bg: "#0e0f13",
          surface: "#15161c",
          panel: "#1a1b23",
          rail: "#101116",
          sidebar: "#16171f",
          hover: "#20222c",
          border: "#26283333",
          muted: "#8b8d98",
          text: "#e7e8ec",
          primary: "#6e56f8",
          primaryHover: "#7d67ff",
          secondary: "#22c3a6",
          danger: "#f04868",
          warning: "#f5a524",
          online: "#3ba55d",
          idle: "#f0b232",
          dnd: "#ed4245",
          offline: "#80848e",
        },
      },
      backgroundImage: {
        "aila-gradient": "linear-gradient(135deg, #6e56f8 0%, #9d5cff 50%, #22c3a6 100%)",
        "aila-radial": "radial-gradient(circle at top, rgba(110,86,248,0.25), transparent 60%)",
      },
      boxShadow: {
        glow: "0 0 40px rgba(110, 86, 248, 0.25)",
      },
      keyframes: {
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "slide-up": { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "pulse-ring": { "0%": { boxShadow: "0 0 0 0 rgba(59,165,93,0.6)" }, "100%": { boxShadow: "0 0 0 8px rgba(59,165,93,0)" } },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
        "slide-up": "slide-up 0.25s ease-out",
        "pulse-ring": "pulse-ring 1.4s cubic-bezier(0.4,0,0.6,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
