// Deliberately duplicated in the Catalog: Remotes share no runtime code (ADR-0001).
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(priceCents: number): string {
  return usd.format(priceCents / 100);
}
