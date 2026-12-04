import { Link } from 'react-router';
import styles from './BuildInfo.module.css';
import { type RemoteBuildInfo, useBuildInfo } from './useBuildInfo';

const time = (date: Date) => date.toLocaleTimeString('en-GB');

function describe(remote: RemoteBuildInfo): string {
  switch (remote.status) {
    case 'loading':
      return 'loading…';
    case 'unavailable':
      return 'unavailable';
    case 'ready': {
      const { version, commit } = remote.build;
      const loadedAt = remote.loaded ? ` · loaded ${time(remote.loaded.loadedAt)}` : '';
      return `v${version} · ${commit}${loadedAt}`;
    }
  }
}

/** Compact Build Info: one line per Remote, linking to /status. */
export function BuildInfoSummary() {
  const remotes = useBuildInfo();
  return (
    <footer className={styles.footer} aria-label="Build Info">
      <ul className={styles.summary}>
        {remotes.map((remote) => (
          <li key={remote.name}>
            <strong>{remote.name}</strong> {describe(remote)}
          </li>
        ))}
      </ul>
      <Link className={styles.link} to="/status">
        Build Info
      </Link>
    </footer>
  );
}
