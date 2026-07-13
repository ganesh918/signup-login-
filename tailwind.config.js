/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        stone: { 150: "#EBE8E1" },
      },
    },
  },
  plugins: [],
};