// The Shell's single path for loading anything from a Remote.
//
// `@module-federation/runtime` must stay on the same version as `@module-federation/rsbuild-plugin`:
// `loadRemote` here talks to the federation instance the plugin's bundled runtime creates.
// apps/shell/rsbuild.config.ts fails the build if the two pins in package.json drift apart.
import { loadRemote } from '@module-federation/runtime';
import type { RemoteId } from './remotes';

/** A Remote's exposed module failed to load (as opposed to rendering and then throwing). */
export class RemoteLoadError extends Error {
  constructor(id: string, options?: { cause?: unknown }) {
    super(`Shell: ${id} could not be loaded`, options);
    this.name = 'RemoteLoadError';
  }
}

/**
 * Loads an exposed module of a Remote through the federation runtime.
 *
 * A static `import('catalog/Catalog')` is retried by the bundler only once: after a failure
 * it keeps throwing the first error, so a Remote that comes back could never be retried.
 * The runtime drops a failed manifest fetch, so each call here really re-attempts the load.
 * Any failure is rejected as a `RemoteLoadError`.
 */
export async function loadRemoteExport<T>(id: `${RemoteId}/${string}`): Promise<T> {
  let module: T | null | undefined;
  try {
    module = await loadRemote<T>(id);
  } catch (cause) {
    throw new RemoteLoadError(id, { cause });
  }
  if (!module) throw new RemoteLoadError(id);
  return module;
}
