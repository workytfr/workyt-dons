import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// Mêmes jetons que workyt.fr (src/app/globals.css du site principal).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
        display: ["var(--font-funnel-display)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      colors: {
        wk: {
          accent: "#ff6a1a",
          "accent-dark": "#c24a0a",
          "accent-2": "#ffb547",
          "accent-3": "#6ec1e4",
          "accent-4": "#7ed957",
          ink: "#1a1512",
          paper: "#fdfaf4",
          "paper-2": "#f5efe3",
        },
      },
      maxWidth: { site: "1280px" },
    },
  },
  plugins: [
    // Effets de survol réservés aux souris : sur écran tactile, un tap
    // déclenche :hover et l'effet reste collé.
    plugin(({ addVariant }) => addVariant("can-hover", "@media (hover: hover) and (pointer: fine)")),
  ],
};

export default config;
