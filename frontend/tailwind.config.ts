import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-figtree)", "Segoe UI", "system-ui", "sans-serif"],
      },
      colors: {
        // Paleta "sala de espera tranquila"
        brand: {
          DEFAULT: "#0E6B57",
          dark: "#0A5545",
          soft: "#E3F1EC",
          softer: "#E9F4F0",
          ink: "#0B5A49",
          light: "#D5EEE5",
        },
        ink: {
          DEFAULT: "#17251F",
          muted: "#44534C",
          soft: "#4F5D57",
        },
        sage: {
          bg: "#F3F5F1",
          panel: "#F7F9F6",
          chip: "#E4E9E5",
          taken: "#E9EDEA",
          line: "#DDE3DE",
          line2: "#E6EBE7",
          field: "#C9D2CC",
          hover: "#EAF0EC",
          close: "#EEF2EF",
        },
        mine: {
          soft: "#FCEBD8",
          line: "#D9A066",
          ink: "#8A4208",
        },
        danger: {
          DEFAULT: "#B3261E",
          soft: "#FDECEA",
          ink: "#8C1D17",
        },
      },
    },
  },
  plugins: [],
};
export default config;
