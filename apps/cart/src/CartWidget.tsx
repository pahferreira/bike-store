import { useId, useState } from 'react';
import { bikeCount, removeLine, subtotalCents, useCartLines } from './cart';
import { formatPrice } from './money';
import styles from './CartWidget.module.css';

export function CartWidget() {
  const lines = useCartLines();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const count = bikeCount(lines);

  return (
    <div className={styles.widget}>
      <button
        type="button"
        className={styles.toggle}
        aria-label={`Cart, ${count} ${count === 1 ? 'Bike' : 'Bikes'}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        Cart <span className={styles.badge}>{count}</span>
      </button>

      {open && (
        <section id={panelId} className={styles.panel} aria-label="Your Cart">
          {lines.length === 0 ? (
            <p className={styles.empty}>Your Cart is empty.</p>
          ) : (
            <>
              <ul className={styles.lines}>
                {lines.map(({ bike, quantity }) => (
                  <li key={bike.id} className={styles.line}>
                    <span className={styles.swatch} style={{ background: bike.colour.css }} aria-hidden />
                    <span className={styles.details}>
                      <span className={styles.name}>{bike.name}</span>{' '}
                      <span className={styles.meta}>
                        {bike.colour.name} · {formatPrice(bike.priceCents)} · Qty {quantity}
                      </span>
                    </span>{' '}
                    <span className={styles.lineTotal}>{formatPrice(bike.priceCents * quantity)}</span>{' '}
                    <button
                      type="button"
                      className={styles.remove}
                      aria-label={`Remove ${bike.name}`}
                      onClick={() => removeLine(bike.id)}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
              <p className={styles.subtotal}>
                Subtotal <strong>{formatPrice(subtotalCents(lines))}</strong>
              </p>
              {/* A plain link: the Cart shares no router with the Shell (ADR-0001). */}
              <a className={styles.checkout} href="/checkout">
                Checkout
              </a>
            </>
          )}
        </section>
      )}
    </div>
  );
}
