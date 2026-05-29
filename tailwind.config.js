/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.tsx"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      keyframes: {
        overlayShow: { from: { opacity: 0 }, to: { opacity: 1 } },
        overlayHide: { from: { opacity: 1 }, to: { opacity: 0 } },
        dialogShow: { from: { opacity: 0 }, to: { opacity: 1 } },
        dialogHide: { from: { opacity: 1 }, to: { opacity: 0 } },
        fadeIn: {
          from: { opacity: 0, transform: "translateY(8px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        popIn: {
          from: { opacity: 0, transform: "scale(0.96) translateY(-4px)" },
          to: { opacity: 1, transform: "scale(1) translateY(0)" },
        },
      },
      animation: {
        overlayShow: "overlayShow 180ms ease-out",
        overlayHide: "overlayHide 150ms ease-in",
        dialogShow: "dialogShow 200ms ease-out",
        dialogHide: "dialogHide 150ms ease-in",
        fadeIn: "fadeIn 300ms ease-out",
        popIn: "popIn 140ms ease-out",
      },
    },
  },
  plugins: [],
};