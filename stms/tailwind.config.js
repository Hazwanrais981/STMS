/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1F4E79",
          light: "#2E6DA4",
          dark: "#153A5B",
        },
        accent: {
          DEFAULT: "#1F9D55",
          light: "#27AE60",
        },
        fg: "var(--fg)",
        "fg-muted": "var(--fg-muted)",
        "fg-faint": "var(--fg-faint)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(2, 12, 27, 0.25)",
        "glass-sm": "0 4px 16px rgba(2, 12, 27, 0.18)",
      },
      keyframes: {
        gradientShift: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        gradientShift: "gradientShift 16s ease infinite",
        fadeIn: "fadeIn .35s ease both",
      },
    },
  },
  plugins: [],
};
