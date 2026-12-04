/// <reference types="@rsbuild/core/types" />

declare module 'catalog/Catalog' {
  import type { ComponentType } from 'react';
  export const Catalog: ComponentType;
}

declare module 'cart/CartWidget' {
  import type { ComponentType } from 'react';
  export const CartWidget: ComponentType;
}

declare module 'cart/Checkout' {
  import type { ComponentType } from 'react';
  export const Checkout: ComponentType;
}

declare module 'catalog/buildInfo' {
  export const buildInfo: { version: string; commit: string; builtAt: string };
}

declare module 'cart/buildInfo' {
  export const buildInfo: { version: string; commit: string; builtAt: string };
}
