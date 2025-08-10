const path = require('path');

module.exports = {
  resolve: {
    alias: {
      '@core': path.resolve(__dirname, 'src/core'),
      '@infrastructure': path.resolve(__dirname, 'src/infrastructure'),
      '@application': path.resolve(__dirname, 'src/application'),
      '@interfaces': path.resolve(__dirname, 'src/interfaces'),
      '@shared': path.resolve(__dirname, 'src/shared'),
    },
  },
};
