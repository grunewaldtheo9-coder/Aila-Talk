import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        aila: {
          bg: "#0b0d13",
          surface: "#12141c",
          surface2: "#181b25",
          surface3: "#1f2330",
          border: "#262b3a",
          primary: "#5865f2",
          primaryHover: "#4752c4",
          accent: "#8b5cf6",
          success: "#23a55a",
          warning: "#f0b232",
          danger: "#f23f42",
          topsecret: "#b91c1c",
          text: "#e7e9f0",
          muted: "#96a0b8",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(88, 101, 242, 0.25)",
        card: "0 8px 30px rgba(0,0,0,0.35)",
      },
      backgroundImage: {
        "aila-gradient":
          "radial-gradient(circle at 20% 20%, rgba(88,101,242,0.18), transparent 40%), radial-gradient(circle at 80% 0%, rgba(139,92,246,0.16), transparent 45%)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(35,165,90,0.55)" },
          "100%": { boxShadow: "0 0 0 8px rgba(35,165,90,0)" },
        },
      },
      animation: {
        "fade-in": "fade-in .2s ease-out",
        "slide-up": "slide-up .25s ease-out",
        "pulse-ring": "pulse-ring 1.5s cubic-bezier(0.4,0,0.6,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
