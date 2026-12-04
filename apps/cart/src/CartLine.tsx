import type { ComponentProps, ReactNode } from 'react';
import { type CartLine, lineTotalCents, subtotalCents } from './cart';
import { formatPrice } from './money';
import styles from './CartLine.module.css';

/** The list that holds CartLineItems. */
export function CartLineList(props: Omit<ComponentProps<'ul'>, 'className'>) {
  return <ul {...props} className={styles.lines} />;
}

/** One Cart Line as a list item. `children` go after the line total, e.g. a remove button. */
export function CartLineItem({ line, children }: { line: CartLine; children?: ReactNode }) {
  const { bike, quantity } = line;
  return (
    <li className={styles.line}>
      <span className={styles.swatch} style={{ background: bike.colour.css }} aria-hidden />
      <span className={styles.details}>
        <span className={styles.name}>{bike.name}</span>{' '}
        <span className={styles.meta}>
          {bike.colour.name} · {formatPrice(bike.priceCents)} · Qty {quantity}
        </span>
      </span>{' '}
      <span className={styles.lineTotal}>{formatPrice(lineTotalCents(line))}</span>
      {children && <> {children}</>}
    </li>
  );
}

export function Subtotal({ lines }: { lines: CartLine[] }) {
  return (
    <p className={styles.subtotal}>
      Subtotal <strong>{formatPrice(subtotalCents(lines))}</strong>
    </p>
  );
}
