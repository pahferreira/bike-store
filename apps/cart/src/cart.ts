import { ADD_TO_CART_EVENT, type BikeSnapshot } from '@spoke/contracts';
import { useSyncExternalStore } from 'react';

/** One Bike in the Cart with its quantity. A Bike appears on at most one Cart Line. */
export interface CartLine {
  bike: BikeSnapshot;
  quantity: number;
}

const STORAGE_KEY = 'spoke:cart';

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    return [];
  }
}

let lines: CartLine[] = load();
const listeners = new Set<() => void>();

function commit(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Storage full or unavailable: the Cart still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

export function addBike(bike: BikeSnapshot) {
  const existing = lines.find((line) => line.bike.id === bike.id);
  commit(
    existing
      ? lines.map((line) => (line === existing ? { ...line, quantity: line.quantity + 1 } : line))
      : [...lines, { bike, quantity: 1 }],
  );
}

export function removeLine(bikeId: string) {
  commit(lines.filter((line) => line.bike.id !== bikeId));
}

function onAddToCart(event: CustomEvent<BikeSnapshot>) {
  addBike(event.detail);
}

/** Listens for Add to Cart only while something in the Cart is mounted. */
function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener(ADD_TO_CART_EVENT, onAddToCart);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener(ADD_TO_CART_EVENT, onAddToCart);
  };
}

export function useCartLines(): CartLine[] {
  return useSyncExternalStore(subscribe, () => lines);
}

export function bikeCount(cartLines: CartLine[]): number {
  return cartLines.reduce((sum, line) => sum + line.quantity, 0);
}

export function subtotalCents(cartLines: CartLine[]): number {
  return cartLines.reduce((sum, line) => sum + line.bike.priceCents * line.quantity, 0);
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(priceCents: number): string {
  return usd.format(priceCents / 100);
}
