const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs'];

// Needed for Supabase
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
