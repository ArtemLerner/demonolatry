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
          bg: "oklch(0.037 0.001 300)",
          surface: "oklch(0.067 0.002 300)",
          "surface-2": "oklch(0.098 0.003 300)",
          border: "oklch(0.920 0.008 65 / 0.08)",
          muted: "oklch(0.620 0.015 45)",
          foreground: "oklch(0.920 0.008 65)",
          foregroundMuted: "oklch(0.620 0.015 45)",
          foregroundDim: "oklch(0.920 0.008 65 / 0.6)",
        },
        crimson: {
          DEFAULT: "oklch(0.320 0.085 30)",
          glow: "oklch(0.320 0.085 30 / 0.25)",
          surface: "oklch(0.320 0.085 30 / 0.1)",
        },
        gold: {
          DEFAULT: "oklch(0.660 0.095 55)",
          dim: "oklch(0.660 0.095 55 / 0.5)",
          glow: "oklch(0.660 0.095 55 / 0.2)",
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "serif"],
        sans: ["Inter", "sans-serif"],
      },
      borderRadius: {
        sm: "0.125rem",
        DEFAULT: "0.125rem",
        lg: "0.125rem",
      },
      animation: {
        flicker: "flicker 4s ease-in-out infinite",
        "fade-in": "fadeIn 0.8s ease-out both",
        "spin-slow": "spin 120s linear infinite",
      },
      keyframes: {
        flicker: {
          "0%, 100%": { opacity: "0.35", transform: "scale(1)" },
          "25%": { opacity: "0.5", transform: "scale(1.02)" },
          "50%": { opacity: "0.25", transform: "scale(0.98)" },
          "75%": { opacity: "0.45", transform: "scale(1.01)" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
