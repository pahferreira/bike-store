import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';
import pkg from './package.json' with { type: 'json' };

const runtimeVersion = pkg.dependencies['@module-federation/runtime'];
const pluginVersion = pkg.devDependencies['@module-federation/rsbuild-plugin'];
if (runtimeVersion !== pluginVersion) {
  throw new Error(
    `shell: @module-federation/runtime (${runtimeVersion}) must match @module-federation/rsbuild-plugin (${pluginVersion}) in apps/shell/package.json`,
  );
}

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
