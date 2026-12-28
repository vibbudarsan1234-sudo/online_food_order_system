/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: "#1E1D1B",
          soft: "#2D2B28",
        },
        slateink: "#57534E",
        beige: {
          50: "#FAF8F5",
          100: "#F4F0E8",
          200: "#E6DFD3",
          300: "#D4C9B8",
        },
        terracotta: {
          DEFAULT: "#C24E2A",
          hover: "#A63E1E",
          tint: "#FBF1ED",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
        serif: ['"Newsreader"', "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
