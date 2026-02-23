import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        estate: {
          50: "#f8f6f0",
          100: "#ede8d8",
          200: "#d9cdb0",
          300: "#c1ab81",
          400: "#ad8f5a",
          500: "#9e7d49",
          600: "#88673d",
          700: "#6e5234",
          800: "#5c4530",
          900: "#4e3b2c",
          950: "#2b1f16",
        },
      },
    },
  },
  plugins: [],
};

export default config;
