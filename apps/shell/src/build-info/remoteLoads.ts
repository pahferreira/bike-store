/**
 * The Shell's half of Build Info: when each Remote was loaded and the URL the
 * Module Federation runtime resolved it from. Filled by remoteLoadsPlugin.
 */
export interface RemoteLoad {
  url: string;
  loadedAt: Date;
}

let loads: Readonly<Record<string, RemoteLoad>> = {};
const listeners = new Set<() => void>();

/** Records the first successful load of a Remote; later loads keep the first. */
export function recordRemoteLoad(remote: string, url: string): void {
  if (loads[remote]) return;
  loads = { ...loads, [remote]: { url, loadedAt: new Date() } };
  for (const listener of listeners) listener();
}

export function getRemoteLoads(): Readonly<Record<string, RemoteLoad>> {
  return loads;
}

export function subscribeToRemoteLoads(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
