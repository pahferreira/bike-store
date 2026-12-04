import { BikeImage } from './BikeImage';
import { bikes, formatPrice } from './bikes';
import styles from './Catalog.module.css';

export function Catalog() {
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
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Catalog;
