import { type FormEvent, useId, useState } from 'react';
import { type CartLine, type Order, placeOrder, subtotalCents, useCartLines } from './cart';
import { formatPrice } from './money';
import styles from './Checkout.module.css';

export function Checkout() {
  const lines = useCartLines();
  const [order, setOrder] = useState<Order | null>(null);

  if (order) return <Confirmation order={order} />;

  return (
    <section className={styles.checkout} aria-label="Checkout">
      <h1 className={styles.heading}>Checkout</h1>
      {lines.length === 0 ? (
        <p className={styles.empty}>
          Your Cart is empty. <a href="/">Browse the Bikes</a>
        </p>
      ) : (
        <div className={styles.columns}>
          <OrderSummary lines={lines} />
          <ShopperForm onSubmit={(shopper) => setOrder(placeOrder(shopper))} />
        </div>
      )}
    </section>
  );
}

function OrderSummary({ lines }: { lines: CartLine[] }) {
  const headingId = useId();
  return (
    <div className={styles.card}>
      <h2 id={headingId} className={styles.subheading}>
        Order summary
      </h2>
      <ul className={styles.lines} aria-labelledby={headingId}>
        {lines.map(({ bike, quantity }) => (
          <li key={bike.id} className={styles.line}>
            <span className={styles.swatch} style={{ background: bike.colour.css }} aria-hidden />
            <span className={styles.details}>
              <span className={styles.name}>{bike.name}</span>{' '}
              <span className={styles.meta}>
                {bike.colour.name} · {formatPrice(bike.priceCents)} · Qty {quantity}
              </span>
            </span>{' '}
            <span className={styles.lineTotal}>{formatPrice(bike.priceCents * quantity)}</span>
          </li>
        ))}
      </ul>
      <p className={styles.subtotal}>
        Subtotal <strong>{formatPrice(subtotalCents(lines))}</strong>
      </p>
    </div>
  );
}

function ShopperForm({ onSubmit }: { onSubmit: (shopper: { name: string; email: string }) => void }) {
  const nameId = useId();
  const emailId = useId();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({ name: String(data.get('name')).trim(), email: String(data.get('email')).trim() });
  };

  return (
    <form className={styles.card} onSubmit={submit}>
      <h2 className={styles.subheading}>Your details</h2>
      <label className={styles.label} htmlFor={nameId}>
        Name
      </label>
      <input
        id={nameId}
        className={styles.input}
        name="name"
        autoComplete="name"
        required
        pattern=".*\S.*"
      />
      <label className={styles.label} htmlFor={emailId}>
        Email
      </label>
      <input id={emailId} className={styles.input} name="email" type="email" autoComplete="email" required />
      <button type="submit" className={styles.place}>
        Place order
      </button>
      <p className={styles.note}>No payment is taken.</p>
    </form>
  );
}

function Confirmation({ order }: { order: Order }) {
  return (
    <section className={styles.checkout} aria-label="Order confirmed">
      <div className={styles.card}>
        <h1 className={styles.heading}>Thank you, {order.shopper.name}!</h1>
        <p>
          Your order number is{' '}
          <strong className={styles.number} data-testid="order-number">
            {order.number}
          </strong>
          .
        </p>
        <p className={styles.meta}>
          A confirmation for {formatPrice(subtotalCents(order.lines))} goes to {order.shopper.email}.
        </p>
        <a href="/">Keep browsing</a>
      </div>
    </section>
  );
}
