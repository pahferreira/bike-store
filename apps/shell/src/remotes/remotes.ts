/** The Remotes the Shell hosts: `id` is the federation name, `name` is the domain name. */
export const REMOTES = [
  { id: 'catalog', name: 'Catalog' },
  { id: 'cart', name: 'Cart' },
] as const;

export type RemoteId = (typeof REMOTES)[number]['id'];
export type RemoteName = (typeof REMOTES)[number]['name'];
