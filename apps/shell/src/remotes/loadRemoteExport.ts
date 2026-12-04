import { loadRemote } from '@module-federation/runtime';

/**
 * Loads an exposed module of a Remote through the federation runtime.
 *
 * A static `import('catalog/Catalog')` is retried by the bundler only once: after a failure
 * it keeps throwing the first error, so a Remote that comes back could never be retried.
 * The runtime drops a failed manifest fetch, so each call here really re-attempts the load.
 */
export async function loadRemoteExport<T>(id: string): Promise<T> {
  const module = await loadRemote<T>(id);
  if (!module) throw new Error(`Shell: ${id} could not be loaded`);
  return module;
}
