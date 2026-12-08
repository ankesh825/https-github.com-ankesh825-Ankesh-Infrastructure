import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#050914",
          900: "#0A1128",
          800: "#111B38",
          700: "#1A284E",
        },
        charcoal: {
          950: "#0F131D",
          900: "#141B2D",
          800: "#1E273D",
          700: "#2C3752",
        },
        gold: {
          300: "#E5CE8B",
          400: "#D8BA67",
          500: "#C8A24A",
          600: "#A88332",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
