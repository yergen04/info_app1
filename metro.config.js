// metro.config.js
const { getDefaultConfig } = require('@expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

config.resolver = {
  ...config.resolver,
  extraNodeModules: {
    ...(config.resolver.extraNodeModules || {}),

    // 1. Вместо реального ws — ваша папка shim_ws
    ws:       path.resolve(projectRoot, 'shim_ws'),

    // 2. Полифиллы для Node-спецмодулей
    stream:   require.resolve('stream-browserify'),
    http:     require.resolve('stream-http'),
    https:    require.resolve('https-browserify'),
    events:   require.resolve('events'),
    net:      path.resolve(projectRoot, 'shim_net.js'),
    crypto:   require.resolve('crypto-browserify'),
    tls:      path.resolve(projectRoot, 'shim_tls.js'),
    url:      require.resolve('url/'),
    zlib:     path.resolve(projectRoot, 'shim_zlib.js'),
  },
};

module.exports = config;
