/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Near-black terminal surfaces
        ink: {
          950: "#08090c",
          900: "#0b0d12",
          850: "#0f1218",
          800: "#13171f",
          700: "#1b212b",
          600: "#272f3c",
        },
        line: "#1f2630",
        // Off-white text
        bone: {
          100: "#f4f5f7",
          200: "#dfe3ea",
          300: "#aab2c0",
          400: "#7b8494",
          500: "#5a626f",
        },
        // Single cool accent, used sparingly
        signal: {
          DEFAULT: "#5b9dff",
          soft: "#7fb4ff",
          dim: "#24344f",
        },
        accent: {
          DEFAULT: "#5b9dff",
          glow: "#3d7de0",
        },
        // Semantic status — reserved for the signal only
        good: { DEFAULT: "#3ecf8e", soft: "#7ce0b4", bg: "#0d2a1f" },
        warn: { DEFAULT: "#e0b341", soft: "#efce7e", bg: "#2a2410" },
        bad: { DEFAULT: "#f0666f", soft: "#f59aa0", bg: "#2a1316" },
      },
      fontFamily: {
        sans: [
          "Inter Tight Variable",
          "Inter Tight",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono Variable",
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      maxWidth: {
        shell: "1180px",
      },
      keyframes: {
        "fade-rise": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "expand-in": {
          "0%": { opacity: "0", transform: "translateY(-4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "grid-pan": {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "40px 40px" },
        },
      },
      animation: {
        "fade-rise": "fade-rise 0.7s cubic-bezier(0.16,1,0.3,1) both",
        "expand-in": "expand-in 0.28s cubic-bezier(0.16,1,0.3,1) both",
      },
    },
  },
  plugins: [],
};
