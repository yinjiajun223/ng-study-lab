module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    // 生产环境下启用CSS压缩
    ...(process.env.NODE_ENV === 'production'
      ? {
          cssnano: {
            preset: [
              'default',
              {
                discardComments: { removeAll: true },
                normalizeWhitespace: true,
                colormin: true,
                minifyFontValues: true,
                minifySelectors: true,
                reduceIdents: false, // 保留动画名称
                zindex: false, // 保留z-index值
              },
            ],
          },
        }
      : {}),
  },
};
