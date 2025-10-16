/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {},
  },
  plugins: [],
  // 优化：只保留使用的CSS，移除未使用的样式
  safelist: [],
};
