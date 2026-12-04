export const PORTS = {
  shell: 3000,
  catalog: 3001,
  cart: 3002,
  brokenCatalog: 3011,
} as const;

export const origin = (port: number) => `http://localhost:${port}`;
