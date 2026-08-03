import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Stater brand — calm, trustworthy, modern (Chowdeck-inspired)
        brand: {
          50: "#e9faf4",
          100: "#c9f3e3",
          200: "#93e7c8",
          300: "#57d5a8",
          400: "#22bd88",
          500: "#0ba071", // primary
          600: "#08805b",
          700: "#0a6549",
          800: "#0b503b",
          900: "#0a4232",
        },
        // the "stater coin" — gold accent (Matthew 17:27)
        coin: {
          400: "#f0c455",
          500: "#e3ac2f",
          600: "#c48d1c",
        },
        ink: {
          DEFAULT: "#0f172a",
          soft: "#475569",
          faint: "#94a3b8",
        },
        canvas: "#f5f7f6",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.06)",
        pop: "0 12px 32px rgba(11,160,113,0.18)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
