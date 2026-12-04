export interface RemoteLoadRecord {
  url: string;
  loadedAt: Date;
}

let loads: Readonly<Record<string, RemoteLoadRecord>> = {};
const listeners = new Set<() => void>();

export function recordRemoteLoad(remote: string, url: string): void {
  if (loads[remote]) return;
  loads = { ...loads, [remote]: { url, loadedAt: new Date() } };
  for (const listener of listeners) listener();
}

export function getRemoteLoads(): Readonly<Record<string, RemoteLoadRecord>> {
  return loads;
}

export function subscribeToRemoteLoads(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
