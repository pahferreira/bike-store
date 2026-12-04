import { Link, Route, Routes } from 'react-router';
import styles from './App.module.css';
import { BuildInfoSummary } from './build-info/BuildInfoSummary';
import { StatusPage } from './build-info/StatusPage';
import { loadRemoteExport } from './remotes/loadRemoteExport';
import { RemoteMount } from './remotes/RemoteMount';
import { RemoteUnavailable } from './remotes/RemoteUnavailable';

const loadCatalog = () => loadRemoteExport<typeof import('catalog/Catalog')>('catalog/Catalog').then((m) => m.Catalog);
const loadCartWidget = () =>
  loadRemoteExport<typeof import('cart/CartWidget')>('cart/CartWidget').then((m) => m.CartWidget);
const loadCheckout = () => loadRemoteExport<typeof import('cart/Checkout')>('cart/Checkout').then((m) => m.Checkout);

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} to="/">
          Spoke &amp; Chain
        </Link>
        <RemoteMount remote="Cart" load={loadCartWidget} fallback={() => null} />
      </header>
      <main className={styles.main}>
        <Routes>
          <Route
            path="/"
            element={
              <RemoteMount
                remote="Catalog"
                load={loadCatalog}
                loading={<p className={styles.loading}>Loading the Catalog…</p>}
                fallback={(retry) => (
                  <RemoteUnavailable
                    title="Catalog unavailable"
                    message="We couldn't load the Bikes right now."
                    onRetry={retry}
                  />
                )}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <RemoteMount
                remote="Cart"
                load={loadCheckout}
                loading={<p className={styles.loading}>Loading Checkout…</p>}
                fallback={(retry) => (
                  <RemoteUnavailable
                    title="Checkout unavailable"
                    message="We couldn't load Checkout right now. Your Cart is safe."
                    onRetry={retry}
                  />
                )}
              />
            }
          />
          <Route path="/status" element={<StatusPage />} />
        </Routes>
      </main>
      <BuildInfoSummary />
    </div>
  );
}
