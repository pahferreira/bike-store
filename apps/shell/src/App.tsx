import { lazy, Suspense } from 'react';
import styles from './App.module.css';

const Catalog = lazy(() => import('catalog/Catalog').then((m) => ({ default: m.Catalog })));

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.brand} href="/">
          Spoke &amp; Chain
        </a>
      </header>
      <main className={styles.main}>
        <Suspense fallback={<p className={styles.loading}>Loading the Catalog…</p>}>
          <Catalog />
        </Suspense>
      </main>
    </div>
  );
}
