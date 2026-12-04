import styles from './CatalogUnavailable.module.css';

export function CatalogUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.panel} role="alert">
      <h2 className={styles.heading}>Catalog unavailable</h2>
      <p className={styles.message}>We couldn't load the Bikes right now.</p>
      <button type="button" className={styles.retry} onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
