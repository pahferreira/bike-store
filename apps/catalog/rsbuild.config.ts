import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'catalog',
      filename: 'remoteEntry.js',
      exposes: {
        './Catalog': './src/Catalog.tsx',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
    // Must stay after the Module Federation plugin. Skipped when ZE_DISABLED=true.
    withZephyr(),
  ],
  html: {
    title: 'Catalog (standalone)',
  },
  server: {
    port: 3001,
    strictPort: true,
  },
  output: {
    // Chunks load from wherever remoteEntry.js was served (localhost:3001 or Zephyr).
    assetPrefix: 'auto',
  },
});
