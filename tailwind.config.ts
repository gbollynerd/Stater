import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Primary = warm charcoal (dark balance cards, primary buttons, active nav)
        brand: {
          50: "#eceeec",
          100: "#d4d8d5",
          200: "#b1b7b3",
          300: "#868e89",
          400: "#565d59",
          500: "#2f3632", // primary charcoal
          600: "#262b28",
          700: "#1e2320",
          800: "#171a18",
          900: "#101211",
        },
        // Gold accent — floating action, progress, highlights ("stater coin")
        coin: {
          50: "#fbf3d9",
          100: "#f8e7ac",
          400: "#f7d266",
          500: "#f2c33d", // accent gold
          600: "#d9a91f",
        },
        // Pastel icon tiles (finance-app list rows)
        tile: {
          sage: "#cdd9cf",
          blue: "#aec6d6",
          rose: "#e9d6cf",
          lilac: "#d8d3e6",
          gold: "#f7e6bd",
        },
        ink: {
          DEFAULT: "#1c1f1d",
          soft: "#5b615d",
          faint: "#9aa19c",
        },
        canvas: "#f3f3ef",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(28,31,29,0.04), 0 10px 26px rgba(28,31,29,0.07)",
        pop: "0 14px 30px rgba(242,195,61,0.30)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
