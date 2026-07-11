/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1B1730",
        violet: {
          50: "#F4F1FE",
          100: "#E9E3FD",
          200: "#CFC2FB",
          300: "#AC97F7",
          400: "#8B6EF2",
          500: "#7C5CFC",
          600: "#6A46EE",
          700: "#5936C7",
        },
        magenta: {
          400: "#E86BAE",
          500: "#D6478A",
          600: "#B93876",
        },
        mist: "#F7F7FB",
      },
      fontFamily: {
        display: ["'Poppins'", "system-ui", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(27, 23, 48, 0.04), 0 8px 24px -12px rgba(27, 23, 48, 0.12)",
      },
      backgroundImage: {
        "jq-gradient": "linear-gradient(115deg, #7C5CFC 0%, #B25FE0 55%, #D6478A 100%)",
      },
    },
  },
  plugins: [],
};
