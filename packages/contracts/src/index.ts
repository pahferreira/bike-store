/**
 * The only thing Remotes share (ADR-0001): an event name and its payload type.
 * Each Remote bundles this at build time; it is never shared through Module
 * Federation.
 *
 * Changes must be additive: add fields, never rename or remove one in a deploy.
 */

/** `CustomEvent` dispatched on `window` when a shopper wants a Bike. */
export const ADD_TO_CART_EVENT = 'spoke:add-to-cart';

/** A Bike's colour: its display name and a CSS colour value. */
export interface Colour {
  name: string;
  css: string;
}

/** A Bike's details as they were at the moment it was added to the Cart. */
export interface BikeSnapshot {
  id: string;
  name: string;
  /** USD, integer cents. */
  priceCents: number;
  colour: Colour;
}

/**
 * What a Remote says about the build that is running, exposed as `./buildInfo`.
 * Injected when the Remote is built, so a Remote-only deploy and Promote
 * changes it without the Shell being rebuilt.
 */
export interface BuildInfo {
  /** Semver, from the Remote's package.json. */
  version: string;
  /** Short git commit the Remote was built from. */
  commit: string;
  /** ISO 8601 timestamp of the build. */
  builtAt: string;
}

declare global {
  interface WindowEventMap {
    [ADD_TO_CART_EVENT]: CustomEvent<BikeSnapshot>;
  }
}
