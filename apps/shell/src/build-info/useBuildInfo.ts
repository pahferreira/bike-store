import type { BuildInfo } from '@spoke/contracts';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { getRemoteLoads, subscribeToRemoteLoads, type RemoteLoad } from './remoteLoads';

const REMOTES = [
  { id: 'catalog', name: 'Catalog', load: () => import('catalog/buildInfo') },
  { id: 'cart', name: 'Cart', load: () => import('cart/buildInfo') },
] as const;

export interface RemoteBuildInfo {
  name: string;
  /** What the Remote says about its build; undefined while loading or if it failed. */
  build?: BuildInfo;
  /** When and from where the Shell loaded the Remote. */
  load?: RemoteLoad;
  unavailable: boolean;
}

type Builds = Record<string, BuildInfo | 'unavailable'>;

/**
 * Build Info for every Remote. The Remote half is read at runtime from each
 * Remote's `./buildInfo` expose, so it changes with a Remote-only deploy and
 * Promote; the Shell is never rebuilt for it.
 */
export function useBuildInfo(): RemoteBuildInfo[] {
  const [builds, setBuilds] = useState<Builds>({});
  const loads = useSyncExternalStore(subscribeToRemoteLoads, getRemoteLoads);

  useEffect(() => {
    let active = true;
    for (const remote of REMOTES) {
      remote.load().then(
        (m) => active && setBuilds((b) => ({ ...b, [remote.id]: m.buildInfo })),
        () => active && setBuilds((b) => ({ ...b, [remote.id]: 'unavailable' })),
      );
    }
    return () => {
      active = false;
    };
  }, []);

  return REMOTES.map(({ id, name }) => {
    const build = builds[id];
    return {
      name,
      build: build === 'unavailable' ? undefined : build,
      load: loads[id],
      unavailable: build === 'unavailable',
    };
  });
}
