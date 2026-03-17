/** @type {import('postcss').Config} */
const config = {
  plugins: {
    // Tailwind v4: use @tailwindcss/postcss, NOT tailwindcss directly
    "@tailwindcss/postcss": {},
  },
};

export default config;
