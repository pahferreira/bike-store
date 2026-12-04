import { useEffect, useState, useSyncExternalStore } from 'react';
import { getRemoteLoads, subscribeToRemoteLoads, type RemoteLoadRecord } from './remoteLoads';

/** What a Remote says about its build; the expected shape is declared in env.d.ts. */
export type RemoteBuild = (typeof import('catalog/buildInfo'))['buildInfo'];

const REMOTES = [
  { id: 'catalog', name: 'Catalog', importBuildInfo: () => import('catalog/buildInfo') },
  { id: 'cart', name: 'Cart', importBuildInfo: () => import('cart/buildInfo') },
] as const;

/** Build Info for one Remote, by how far the Shell has got reading it. */
export type RemoteBuildInfo =
  | { status: 'loading'; name: string; loaded?: RemoteLoadRecord }
  | { status: 'ready'; name: string; build: RemoteBuild; loaded?: RemoteLoadRecord }
  | { status: 'unavailable'; name: string };

type BuildResult = { status: 'ready'; build: RemoteBuild } | { status: 'unavailable' };

/**
 * Build Info for every Remote. The Remote half is read at runtime from each
 * Remote's `./buildInfo` expose, so it changes with a Remote-only deploy and
 * Promote; the Shell is never rebuilt for it.
 */
export function useBuildInfo(): RemoteBuildInfo[] {
  const [results, setResults] = useState<Record<string, BuildResult>>({});
  const loads = useSyncExternalStore(subscribeToRemoteLoads, getRemoteLoads);

  useEffect(() => {
    let active = true;
    const settle = (id: string, result: BuildResult) => {
      if (active) setResults((current) => ({ ...current, [id]: result }));
    };
    for (const { id, importBuildInfo } of REMOTES) {
      importBuildInfo().then(
        (m) => settle(id, { status: 'ready', build: m.buildInfo }),
        () => settle(id, { status: 'unavailable' }),
      );
    }
    return () => {
      active = false;
    };
  }, []);

  return REMOTES.map(({ id, name }): RemoteBuildInfo => {
    const result = results[id];
    const loaded = loads[id];
    if (!result) return { status: 'loading', name, loaded };
    if (result.status === 'unavailable') return { status: 'unavailable', name };
    return { status: 'ready', name, build: result.build, loaded };
  });
}
