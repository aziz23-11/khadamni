/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#0a1428",
        accent: "#2f8fef",
        ink: "#050b1a",
        paper: "#efefef",
        line: "#2a2a2c",
      },
      fontFamily: {
        display: ["'Archivo Black'", "Impact", "sans-serif"],
        body: ["Inter", "-apple-system", "Helvetica Neue", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
