import styles from './RemoteUnavailable.module.css';

interface RemoteUnavailableProps {
  title: string;
  message: string;
  onRetry: () => void;
}

export function RemoteUnavailable({ title, message, onRetry }: RemoteUnavailableProps) {
  return (
    <div className={styles.panel} role="alert">
      <h2 className={styles.heading}>{title}</h2>
      <p className={styles.message}>{message}</p>
      <button type="button" className={styles.retry} onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
