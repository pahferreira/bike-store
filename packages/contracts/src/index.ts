/**
 * The only thing Remotes share (ADR-0001): an event name and its payload type.
 * Each Remote bundles this at build time; it is never shared through Module
 * Federation.
 *
 * Changes must be additive: add fields, never rename or remove one in a deploy.
 */

/** `CustomEvent` dispatched on `window` when a shopper wants a Bike. */
export const ADD_TO_CART_EVENT = 'spoke:add-to-cart';

/** A Bike's details as they were at the moment it was added to the Cart. */
export interface BikeSnapshot {
  id: string;
  name: string;
  /** USD, integer cents. */
  priceCents: number;
  colour: {
    name: string;
    css: string;
  };
}

declare global {
  interface WindowEventMap {
    [ADD_TO_CART_EVENT]: CustomEvent<BikeSnapshot>;
  }
}
