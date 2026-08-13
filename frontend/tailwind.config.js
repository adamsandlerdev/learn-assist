/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#12122a",
        "surface-raised": "#1a1a3e",
        "surface-hover": "#222250",
        "surface-border": "#2a2a5a",
        "accent-violet": "#8B5CF6",
        "accent-cyan": "#22D3EE",
        "accent-lime": "#A3E635",
        "accent-pink": "#F472B6",
        "accent-orange": "#FB923C",
        fg: "#E8ECF4",
        "fg-muted": "#8892A8",
        "fg-dim": "#5A6480",
      },
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        body: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(139, 92, 246, 0.15)",
        card: "0 4px 24px rgba(0, 0, 0, 0.3)",
        "card-hover": "0 8px 32px rgba(0, 0, 0, 0.4)",
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out forwards",
        "slide-up": "slide-up 0.5s ease-out forwards",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "progress-fill": "progress-fill 1s ease-out forwards",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(139, 92, 246, 0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(139, 92, 246, 0.4)" },
        },
        "progress-fill": {
          from: { width: "0%" },
          to: { width: "var(--progress)" },
        },
      },
    },
  },
  plugins: [],
};
