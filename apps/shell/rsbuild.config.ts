import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';
import pkg from './package.json' with { type: 'json' };

// src/remotes/loadRemoteExport.ts calls `loadRemote` from @module-federation/runtime, which must
// share the federation instance that the plugin's bundled runtime creates. Keep both pinned to
// the same exact version; fail fast if someone bumps one without the other.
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
