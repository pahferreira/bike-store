import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'shell',
      remotes: {
        catalog: 'catalog@http://localhost:3001/mf-manifest.json',
        cart: 'cart@http://localhost:3002/mf-manifest.json',
      },
      runtimePlugins: ['./src/build-info/remoteLoadsPlugin.ts'],
      // The default 'version-first' fetches every Remote's entry at startup to negotiate
      // shared versions, so one Remote being down would take the whole Shell with it.
      // 'loaded-first' only touches a Remote when something mounts it (issue #5).
      shareStrategy: 'loaded-first',
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
    withZephyr(),
  ],
  html: {
    title: 'Spoke & Chain',
  },
  server: {
    port: 3000,
    strictPort: true,
  },
});
