import { loadRemote } from '@module-federation/runtime';
import type { RemoteId } from './remotes';

export class RemoteLoadError extends Error {
  constructor(id: string, options?: { cause?: unknown }) {
    super(`Shell: ${id} could not be loaded`, options);
    this.name = 'RemoteLoadError';
  }
}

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
