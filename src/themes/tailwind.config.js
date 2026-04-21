/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dynamic branding colors
        primary: {
          DEFAULT: 'var(--color-primary, #2563eb)',
          dark: 'var(--color-secondary, #1e40af)',
        },
      },
      fontFamily: {
        sans: ['var(--font-family, Inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
