import type { ReactNode } from 'react';
import styles from './BuildInfo.module.css';
import type { RemoteLoadRecord } from './remoteLoads';
import { type RemoteBuild, type RemoteBuildInfo, useBuildInfo } from './useBuildInfo';

const PENDING = <span className={styles.muted}>…</span>;

/** One Build Info field; shows the pending placeholder until its value is known. */
function Field({ testId, value }: { testId: string; value: ReactNode }) {
  return <dd data-testid={testId}>{value ?? PENDING}</dd>;
}

function Details({ build, loaded }: { build?: RemoteBuild; loaded?: RemoteLoadRecord }) {
  return (
    <dl className={styles.details}>
      <dt>Version</dt>
      <Field testId="version" value={build?.version} />
      <dt>Commit</dt>
      <Field testId="commit" value={build && <code>{build.commit}</code>} />
      <dt>Built at</dt>
      <Field testId="built-at" value={build && new Date(build.builtAt).toLocaleString('en-GB')} />
      <dt>Loaded at</dt>
      <Field testId="loaded-at" value={loaded?.loadedAt.toLocaleString('en-GB')} />
      <dt>Manifest URL</dt>
      <Field testId="manifest-url" value={loaded && <code>{loaded.url}</code>} />
    </dl>
  );
}

function RemoteDetails({ remote }: { remote: RemoteBuildInfo }) {
  switch (remote.status) {
    case 'unavailable':
      return <p>Unavailable: the Shell could not load this Remote.</p>;
    case 'loading':
      return <Details loaded={remote.loaded} />;
    case 'ready':
      return <Details build={remote.build} loaded={remote.loaded} />;
  }
}

/** Full Build Info for every Remote, including the manifest URL the Shell loaded it from. */
export function StatusPage() {
  const remotes = useBuildInfo();
  return (
    <div className={styles.status}>
      <h1>Build Info</h1>
      <p className={styles.muted}>Which version of each Remote is running in this Shell.</p>
      <div className={styles.cards}>
        {remotes.map((remote) => (
          <section key={remote.name} className={styles.card} aria-label={`${remote.name} Remote`}>
            <h2>{remote.name}</h2>
            <RemoteDetails remote={remote} />
          </section>
        ))}
      </div>
    </div>
  );
}
