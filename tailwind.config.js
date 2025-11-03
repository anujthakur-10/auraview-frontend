module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        orange: { 500: "#ff6f00" },
        yellow: { 400: "#ffc107" },
        red: { 500: "#dc3545" },
      },
      boxShadow: {
        orange: "0 0 20px 0 #ff6f00a0",
      },
      animation: {
        fadeIn: "fadeIn 0.6s cubic-bezier(0.42, 0, 0.58, 1) both",
        pop: "popIn 0.3s cubic-bezier(0.42, 0, 0.58, 1)",
        glow: "glow 1.5s ease-in-out infinite alternate",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(18px)" },
          "100%": { opacity: 1, transform: "none" }
        },
        popIn: {
          "0%": { transform: "scale(0.8)" },
          "80%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)" }
        },
        glow: {
          "0%": { boxShadow: "0 0 8px 0 #ff6f00cc" },
          "100%": { boxShadow: "0 0 24px 0 #ff6f00cc" }
        }
      }
    },
  },
  plugins: [],
}
