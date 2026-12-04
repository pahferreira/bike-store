import { Link } from 'react-router';
import styles from './BuildInfo.module.css';
import { useBuildInfo } from './useBuildInfo';

const time = (date: Date) => date.toLocaleTimeString('en-GB');

/** Compact Build Info: one line per Remote, linking to /status. */
export function BuildInfoFooter() {
  const remotes = useBuildInfo();
  return (
    <footer className={styles.footer}>
      <ul className={styles.summary}>
        {remotes.map(({ name, build, load, unavailable }) => (
          <li key={name}>
            <strong>{name}</strong>{' '}
            {unavailable
              ? 'unavailable'
              : build
                ? `v${build.version} · ${build.commit}${load ? ` · loaded ${time(load.loadedAt)}` : ''}`
                : 'loading…'}
          </li>
        ))}
      </ul>
      <Link className={styles.link} to="/status">
        Build Info
      </Link>
    </footer>
  );
}
