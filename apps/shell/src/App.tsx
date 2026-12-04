import { lazy, Suspense } from 'react';
import styles from './App.module.css';

const Catalog = lazy(() => import('catalog/Catalog').then((m) => ({ default: m.Catalog })));
const CartWidget = lazy(() => import('cart/CartWidget').then((m) => ({ default: m.CartWidget })));

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.brand} href="/">
          Spoke &amp; Chain
        </a>
        <Suspense fallback={null}>
          <CartWidget />
        </Suspense>
      </header>
      <main className={styles.main}>
        <Suspense fallback={<p className={styles.loading}>Loading the Catalog…</p>}>
          <Catalog />
        </Suspense>
      </main>
    </div>
  );
}
