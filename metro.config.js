const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

// Support expo-sqlite WASM on web
config.resolver.assetExts.push('wasm');

const uniwindConfig = withUniwindConfig(config, {
  cssEntryFile: './src/global.css',
  dtsFile: './src/uniwind-types.d.ts',
});

const prevEnhanceMiddleware = uniwindConfig.server?.enhanceMiddleware;
uniwindConfig.server = {
  ...uniwindConfig.server,
  enhanceMiddleware: (metroMiddleware, metroServer) => {
    const wrapped = prevEnhanceMiddleware
      ? prevEnhanceMiddleware(metroMiddleware, metroServer)
      : metroMiddleware;
    return (req, res, next) => {
      res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      return wrapped(req, res, next);
    };
  },
};

module.exports = uniwindConfig;
