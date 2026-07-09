/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Montserrat",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      fontSize: {
        "2xs": ["0.625rem", "0.75rem"],
      },
      colors: {
        main: "rgb(var(--main) / <alpha-value>)",
        mainText: "rgb(var(--mainText) / <alpha-value>)",
        mainHover: "rgb(var(--mainHover) / <alpha-value>)",
        from: "rgb(var(--from) / <alpha-value>)",
        to: "rgb(var(--to) / <alpha-value>)",
      },
      backgroundImage: {
        default:
          "linear-gradient(to bottom right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / var(--tw-bg-opacity, 0.9)))",
      },
      dropShadow: {
        light: "0 0.0625rem 0.0625rem rgb(0 0 0 / 0.4)",
      },
    },
  },
  plugins: [],
};
