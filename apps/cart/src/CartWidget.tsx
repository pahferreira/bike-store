import { useId, useState } from 'react';
import { bikeCount, removeLine, useCartLines } from './cart';
import { CartLineItem, CartLineList, Subtotal } from './CartLine';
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
              <CartLineList>
                {lines.map((line) => (
                  <CartLineItem key={line.bike.id} line={line}>
                    <button
                      type="button"
                      className={styles.remove}
                      aria-label={`Remove ${line.bike.name}`}
                      onClick={() => removeLine(line.bike.id)}
                    >
                      ×
                    </button>
                  </CartLineItem>
                ))}
              </CartLineList>
              <Subtotal lines={lines} />
              {/* A plain link: Remotes share no runtime code, so the Cart can't use the Shell's router. */}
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
