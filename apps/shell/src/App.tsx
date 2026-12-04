import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router';
import styles from './App.module.css';
import { BuildInfoSummary } from './build-info/BuildInfoSummary';
import { StatusPage } from './build-info/StatusPage';

const Catalog = lazy(() => import('catalog/Catalog').then((m) => ({ default: m.Catalog })));
const CartWidget = lazy(() => import('cart/CartWidget').then((m) => ({ default: m.CartWidget })));

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} to="/">
          Spoke &amp; Chain
        </Link>
        <Suspense fallback={null}>
          <CartWidget />
        </Suspense>
      </header>
      <main className={styles.main}>
        <Routes>
          <Route
            path="/"
            element={
              <Suspense fallback={<p className={styles.loading}>Loading the Catalog…</p>}>
                <Catalog />
              </Suspense>
            }
          />
          <Route path="/status" element={<StatusPage />} />
        </Routes>
      </main>
      <BuildInfoSummary />
    </div>
  );
}
