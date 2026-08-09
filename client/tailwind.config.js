/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        amazon_blue: {
          light: "#232f3e",
          DEFAULT: "#131921",
        },
        amazon_yellow: "#febd69",
        light_bg: "#f3f3f3",
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        "mono-jb": ["JetBrains Mono", "monospace"],
      },

    },
  },
  plugins: [],
}
