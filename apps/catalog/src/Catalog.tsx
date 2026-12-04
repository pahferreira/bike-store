import { ADD_TO_CART_EVENT, type BikeSnapshot } from '@spoke/contracts';
import { BikeImage } from './BikeImage';
import { type Bike, bikes, formatPrice } from './bikes';
import styles from './Catalog.module.css';

/** Announces Add to Cart (ADR-0001). Whoever owns the Cart decides what to do with it. */
function announceAddToCart({ id, name, priceCents, colour }: Bike) {
  const snapshot: BikeSnapshot = { id, name, priceCents, colour: { ...colour } };
  window.dispatchEvent(new CustomEvent(ADD_TO_CART_EVENT, { detail: snapshot }));
}

export function Catalog() {
  if (__CATALOG_BREAK__ === 'render') {
    throw new Error('Catalog: deliberately broken build (CATALOG_BREAK=render)');
  }
  return (
    <section className={styles.catalog} aria-labelledby="catalog-heading">
      <h2 id="catalog-heading" className={styles.heading}>
        Catalog
      </h2>
      <ul className={styles.grid}>
        {bikes.map((bike) => (
          <li key={bike.id} className={styles.card}>
            <div className={styles.picture}>
              <BikeImage tint={bike.colour.css} label={`${bike.name} in ${bike.colour.name}`} />
            </div>
            <h3 className={styles.name}>{bike.name}</h3>
            <p className={styles.meta}>
              <span className={styles.category}>{bike.category}</span>
              <span className={styles.colour}>
                <span className={styles.swatch} style={{ background: bike.colour.css }} aria-hidden />
                {bike.colour.name}
              </span>
            </p>
            <p className={styles.price}>{formatPrice(bike.priceCents)}</p>
            <button type="button" className={styles.addToCart} onClick={() => announceAddToCart(bike)}>
              Add to Cart
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
