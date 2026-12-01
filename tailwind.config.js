/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f6f1",
          100: "#e4eadf",
          500: "#52745d",
          600: "#315b46",
          700: "#264a38",
          900: "#1d392b",
        },
      },
      boxShadow: {
        card: "0 8px 24px rgb(41 39 32 / 0.06)",
      },
    },
  },
  plugins: [],
};
