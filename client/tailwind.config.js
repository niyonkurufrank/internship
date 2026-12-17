export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: "#12101D",
        card: "#1E1A2E",
        border: "#2E2942",
        primary: "#A855F7",
        pinky: "#E879F9",
        muted: "#A1A1AA",
      },
      animation: {
        "spin-slow": "spin 0.9s linear infinite",
        "bounce-dot": "bounceDot 1s infinite",
        "loading-bar": "loadingBar 1.2s infinite",
      },
      keyframes: {
        bounceDot: {
          "0%, 100%": { opacity: "0.3", transform: "translateY(0)" },
          "50%": { opacity: "1", transform: "translateY(-5px)" },
        },
        loadingBar: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(400%)" },
        },
      },
    },
  },
  plugins: [],
}