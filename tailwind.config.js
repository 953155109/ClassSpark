/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      keyframes: {
        "daily-double-pop": {
          "0%": { transform: "scale(0.6) rotate(-4deg)", opacity: "0" },
          "60%": { transform: "scale(1.08) rotate(1deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: "1" },
        },
        "confetti-fall": {
          "0%": { transform: "translateY(-10vh) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(100vh) rotate(720deg)", opacity: "0" },
        },
        "card-reveal": {
          "0%": { transform: "perspective(900px) rotateX(14deg) scale(0.96)", opacity: "0" },
          "100%": { transform: "perspective(900px) rotateX(0deg) scale(1)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "slot-bounce": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "daily-double-pop": "daily-double-pop 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "confetti-fall": "confetti-fall 1.8s ease-in forwards",
        "card-reveal": "card-reveal 0.3s ease-out forwards",
        shimmer: "shimmer 1.8s linear infinite",
        "slot-bounce": "slot-bounce 0.35s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
