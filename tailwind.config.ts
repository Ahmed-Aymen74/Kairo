import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#F4F1EA",
        offblack: "#0E0E0E",
        stone: {
          DEFAULT: "#A8A29A",
          100: "#EAE6DD",
          200: "#DDD7CB",
          300: "#C7BFB2",
          400: "#A8A29A",
          500: "#7C766E",
          600: "#58534D",
          700: "#35322E",
          800: "#22201E",
          900: "#171615",
        },
        accent: {
          DEFAULT: "#E4571E",
          hover: "#C94713",
        },
      },
      fontFamily: {
        display: ["var(--font-anton)", "Impact", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        arabic: ["var(--font-ibm-arabic)", "Tahoma", "sans-serif"],
      },
      borderRadius: {
        none: "0px",
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-rtl": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
        "marquee-rtl": "marquee-rtl 28s linear infinite",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
