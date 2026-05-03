import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17201b",
        field: "#f5f1e8",
        moss: "#546a4c",
        copper: "#b86f3c",
        river: "#3b6f7d",
        linen: "#fbf8f0"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(23, 32, 27, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
