/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          bg: "#0a0a0c",
          surface: "#121016",
          border: "#2a242c",
          muted: "#8e847a",
          foreground: "#e8e2da",
          foregroundMuted: "#8e847a",
          foregroundDim: "#5a5048",
        },
        crimson: {
          DEFAULT: "#8b1a1a",
          glow: "rgba(139, 26, 26, 0.25)",
          surface: "rgba(139, 26, 26, 0.1)",
        },
        gold: {
          DEFAULT: "#b8975a",
          dim: "#8c7346",
          glow: "rgba(184, 151, 90, 0.2)",
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "serif"],
        sans: ["Inter", "sans-serif"],
      },
      animation: {
        flicker: "flicker 4s ease-in-out infinite",
        "fade-in": "fadeIn 0.8s ease-out both",
      },
      keyframes: {
        flicker: {
          "0%, 100%": { opacity: "0.35", transform: "scale(1)" },
          "25%": { opacity: "0.5", transform: "scale(1.02)" },
          "50%": { opacity: "0.25", transform: "scale(0.98)" },
          "75%": { opacity: "0.45", transform: "scale(1.01)" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
