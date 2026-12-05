import { type FormEvent, useId, useState } from 'react';
import { type CartLine, type Order, placeOrder, type Shopper, subtotalCents, useCartLines } from './cart';
import { CartLineItem, CartLineList, Subtotal } from './CartLine';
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
    <div className={`${styles.card} ${styles.summary}`}>
      <h2 id={headingId} className={styles.subheading}>
        Order summary
      </h2>
      <CartLineList aria-labelledby={headingId}>
        {lines.map((line) => (
          <CartLineItem key={line.bike.id} line={line} />
        ))}
      </CartLineList>
      <Subtotal lines={lines} />
    </div>
  );
}

function ShopperForm({ onSubmit }: { onSubmit: (shopper: Shopper) => void }) {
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
