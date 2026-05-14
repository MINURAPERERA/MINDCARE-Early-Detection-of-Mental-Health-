import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          blue: "#E3F2FD",
          purple: "#F3E5F5",
          pink: "#FCE4EC",
          yellow: "#FFF9C4",
          green: "#E8F5E9"
        },
        dark: {
          main: "#1A1A1A",
          card: "#2D2D2D"
        }
      },
      backgroundImage: {
        'gradient-calm': 'linear-gradient(to bottom right, #E3F2FD, #F3E5F5)',
      }
    },
  },
  plugins: [],
};
export default config;