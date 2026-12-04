// Local dev server ports, shared by playwright.config.ts and the e2e specs.
// They must match `server.port` in each app's rsbuild.config.ts, the Shell's `remotes`
// URLs, and the `--port` in apps/catalog's `dev:broken` script.
export const PORTS = {
  shell: 3000,
  catalog: 3001,
  cart: 3002,
  /** A Catalog built to throw on render (README, "Breaking a Remote"). */
  brokenCatalog: 3011,
} as const;

export const origin = (port: number) => `http://localhost:${port}`;
