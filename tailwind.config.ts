import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F4F0",
        creme: "#DAD1C5",
        cabernet: "#613B44",
        winterscape: "#B0BAC8",
        foliage: "#6B8870",
        ink: "#2C2224",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        sheen: {
          "0%": { transform: "translateX(-150%) skewX(-20deg)" },
          "60%": { transform: "translateX(250%) skewX(-20deg)" },
          "100%": { transform: "translateX(250%) skewX(-20deg)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
        sheen: "sheen 2.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
