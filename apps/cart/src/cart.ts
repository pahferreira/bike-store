import { ADD_TO_CART_EVENT, type BikeSnapshot } from '@spoke/contracts';
import { useSyncExternalStore } from 'react';

/** One Bike in the Cart with its quantity. A Bike appears on at most one Cart Line. */
export interface CartLine {
  bike: BikeSnapshot;
  quantity: number;
}

const STORAGE_KEY = 'spoke:cart';

type Shape = Record<string, unknown>;
const isObject = (value: unknown): value is Shape => typeof value === 'object' && value !== null;

/** The Catalog is deployed separately, so its events and our own storage are untrusted input. */
function isBikeSnapshot(value: unknown): value is BikeSnapshot {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Number.isInteger(value.priceCents) &&
    isObject(value.colour) &&
    typeof value.colour.name === 'string' &&
    typeof value.colour.css === 'string'
  );
}

function isCartLine(value: unknown): value is CartLine {
  return (
    isObject(value) &&
    isBikeSnapshot(value.bike) &&
    Number.isInteger(value.quantity) &&
    (value.quantity as number) > 0
  );
}

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isCartLine) : [];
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

export interface Shopper {
  name: string;
  email: string;
}

/** The record of a completed Checkout. Not persisted, and no payment is taken. */
export interface Order {
  number: string;
  shopper: Shopper;
  lines: CartLine[];
}

function fakeOrderNumber(): string {
  return `SC-${Math.floor(100000 + Math.random() * 900000)}`;
}

/** Places an Order for the current Cart Lines and empties the Cart. */
export function placeOrder(shopper: Shopper): Order {
  const order: Order = { number: fakeOrderNumber(), shopper, lines };
  commit([]);
  return order;
}

// Registered once at load, so Add to Cart is heard even when no Cart widget is mounted.
window.addEventListener(ADD_TO_CART_EVENT, (event) => {
  if (isBikeSnapshot(event.detail)) addBike(event.detail);
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCartLines(): CartLine[] {
  return useSyncExternalStore(subscribe, () => lines);
}

export function bikeCount(cartLines: CartLine[]): number {
  return cartLines.reduce((sum, line) => sum + line.quantity, 0);
}

export function lineTotalCents(line: CartLine): number {
  return line.bike.priceCents * line.quantity;
}

export function subtotalCents(cartLines: CartLine[]): number {
  return cartLines.reduce((sum, line) => sum + lineTotalCents(line), 0);
}
