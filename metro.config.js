const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable Metro to resolve .web.js extensions for Next.js compatibility
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Configure Metro to work with Next.js
config.transformer.getTransformOptions = async () => ({
  transform: {
    experimentalImportSupport: false,
    inlineRequires: false,
  },
});

module.exports = config;