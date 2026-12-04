import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import type { BuildInfo } from './src/buildInfo';
import { withZephyr } from 'zephyr-rsbuild-plugin';

function shortCommit(): string {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return process.env.GITHUB_SHA?.slice(0, 7) ?? 'unknown';
  }
}

const buildInfo: BuildInfo = {
  version: JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version,
  commit: shortCommit(),
  builtAt: new Date().toISOString(),
};

export default defineConfig({
  source: {
    define: { __BUILD_INFO__: JSON.stringify(buildInfo) },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'cart',
      filename: 'remoteEntry.js',
      exposes: {
        './CartWidget': './src/CartWidget.tsx',
        './Checkout': './src/Checkout.tsx',
        './buildInfo': './src/buildInfo.ts',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
    withZephyr(),
  ],
  html: {
    title: 'Cart (standalone)',
  },
  server: {
    port: 3002,
    strictPort: true,
  },
  output: {
    assetPrefix: 'auto',
  },
});
