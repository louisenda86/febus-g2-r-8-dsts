module.exports = {
  content: ['./docs/index.html', './docs/deck.js'],
  theme: {
    extend: {
      colors: {
        alabaster: '#F4F3EE',
        ink: '#111214',
        hairline: '#D6D4CC',
        obsidian: '#0C0D10',
        vermilion: '#FF3B00',
        cobalt: '#0057FF',
        muted: '#6E6D68'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      }
    }
  }
};
