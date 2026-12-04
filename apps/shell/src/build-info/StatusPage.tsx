import styles from './BuildInfo.module.css';
import { useBuildInfo } from './useBuildInfo';

const pending = <span className={styles.muted}>…</span>;

/** Full Build Info for every Remote, including where the Shell resolved it from. */
export function StatusPage() {
  const remotes = useBuildInfo();
  return (
    <div className={styles.status}>
      <h1>Build Info</h1>
      <p className={styles.muted}>Which version of each Remote is running in this Shell.</p>
      <div className={styles.cards}>
        {remotes.map(({ name, build, load, unavailable }) => (
          <section key={name} className={styles.card} aria-label={`${name} Remote`}>
            <h2>{name}</h2>
            {unavailable ? (
              <p>Unavailable: the Shell could not load this Remote.</p>
            ) : (
              <dl className={styles.details}>
                <dt>Version</dt>
                <dd>{build ? build.version : pending}</dd>
                <dt>Commit</dt>
                <dd>
                  <code>{build ? build.commit : '…'}</code>
                </dd>
                <dt>Built at</dt>
                <dd>{build ? new Date(build.builtAt).toLocaleString('en-GB') : pending}</dd>
                <dt>Loaded at</dt>
                <dd>{load ? load.loadedAt.toLocaleString('en-GB') : pending}</dd>
                <dt>Resolved from</dt>
                <dd>
                  <code data-testid="resolved-url">{load?.url}</code>
                </dd>
              </dl>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
