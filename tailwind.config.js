/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        veloBlue: "#0B192C",
        veloOrange: "#FF6B00",
      },
    },
  },
  plugins: [],
};
