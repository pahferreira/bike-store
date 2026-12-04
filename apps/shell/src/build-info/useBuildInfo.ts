import { useEffect, useState, useSyncExternalStore } from 'react';
import { loadRemoteExport } from '../remotes/loadRemoteExport';
import { REMOTES, type RemoteId, type RemoteName } from '../remotes/remotes';
import { getRemoteLoads, subscribeToRemoteLoads, type RemoteLoadRecord } from './remoteLoads';

type BuildInfoModule = typeof import('catalog/buildInfo');
export type RemoteBuild = BuildInfoModule['buildInfo'];

export type RemoteBuildInfo =
  | { status: 'loading'; name: RemoteName; loaded?: RemoteLoadRecord }
  | { status: 'ready'; name: RemoteName; build: RemoteBuild; loaded?: RemoteLoadRecord }
  | { status: 'unavailable'; name: RemoteName };

type BuildResult = { status: 'ready'; build: RemoteBuild } | { status: 'unavailable' };

export function useBuildInfo(): RemoteBuildInfo[] {
  const [results, setResults] = useState<Partial<Record<RemoteId, BuildResult>>>({});
  const loads = useSyncExternalStore(subscribeToRemoteLoads, getRemoteLoads);

  useEffect(() => {
    let active = true;
    const settle = (id: RemoteId, result: BuildResult) => {
      if (active) setResults((current) => ({ ...current, [id]: result }));
    };
    for (const { id } of REMOTES) {
      loadRemoteExport<BuildInfoModule>(`${id}/buildInfo`).then(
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
