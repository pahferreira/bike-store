/// <reference types="@rsbuild/core/types" />

declare module 'catalog/Catalog' {
  import type { ComponentType } from 'react';
  export const Catalog: ComponentType;
}

declare module 'cart/CartWidget' {
  import type { ComponentType } from 'react';
  export const CartWidget: ComponentType;
}

/**
 * The Build Info shape the Shell expects from each Remote's `./buildInfo`
 * expose. Declared here, not shared: each Remote owns its own type (ADR-0001).
 */
declare module 'catalog/buildInfo' {
  export const buildInfo: { version: string; commit: string; builtAt: string };
}

declare module 'cart/buildInfo' {
  export const buildInfo: { version: string; commit: string; builtAt: string };
}
