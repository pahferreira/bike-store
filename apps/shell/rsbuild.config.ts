import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'shell',
      // Local dev URLs. On a Zephyr build, `zephyr:dependencies` in package.json
      // rewrites each remote (same key) to the Remote's `production` Environment (ADR-0002).
      remotes: {
        catalog: 'catalog@http://localhost:3001/mf-manifest.json',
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
    title: 'Spoke & Chain',
  },
  server: {
    port: 3000,
    strictPort: true,
  },
});
