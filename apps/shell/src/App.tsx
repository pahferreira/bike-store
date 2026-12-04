import { Link, Route, Routes } from 'react-router';
import styles from './App.module.css';
import { BuildInfoSummary } from './build-info/BuildInfoSummary';
import { StatusPage } from './build-info/StatusPage';
import { CatalogUnavailable } from './remotes/CatalogUnavailable';
import { loadRemoteExport } from './remotes/loadRemoteExport';
import { RemoteMount } from './remotes/RemoteMount';

const loadCatalog = () => loadRemoteExport<typeof import('catalog/Catalog')>('catalog/Catalog').then((m) => m.Catalog);
const loadCartWidget = () =>
  loadRemoteExport<typeof import('cart/CartWidget')>('cart/CartWidget').then((m) => m.CartWidget);

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} to="/">
          Spoke &amp; Chain
        </Link>
        {/* A failed Cart just hides its widget; the rest of the store keeps working. */}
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
                fallback={(retry) => <CatalogUnavailable onRetry={retry} />}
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
