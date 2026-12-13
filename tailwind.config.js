/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "system-ui", "sans-serif"],
        display: ["Outfit", "system-ui", "sans-serif"],
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        syne: ["Syne", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
        condensed: ['"Fjalla One"', "sans-serif"],
        script: ['"Mrs Saint Delafield"', "cursive"],
      },
      colors: {
        bg: {
          primary: "var(--bg-primary)",
          card: "var(--bg-card)",
          elevated: "var(--bg-elevated)",
        },
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        border: {
          subtle: "var(--border-subtle)",
          hover: "var(--border-hover)",
        },
        accent: {
          red: "#DC2626",
          crimson: "#991B1B",
          pink: "#EC4899",
          orange: "#F97316",
          purple: "#8B5CF6",
          green: "#22C55E",
        },
      },
      borderRadius: {
        bento: "28px",
      },
      animation: {
        "border-spin": "border-spin 4s linear infinite",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
      },
      keyframes: {
        "border-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.5", transform: "scale(1.25)" },
        },
      },
    },
  },
  plugins: [],
};
