/// <reference types="@rsbuild/core/types" />

declare module 'catalog/Catalog' {
  import type { ComponentType } from 'react';
  export const Catalog: ComponentType;
}

declare module 'cart/CartWidget' {
  import type { ComponentType } from 'react';
  export const CartWidget: ComponentType;
}

declare module 'catalog/buildInfo' {
  export const buildInfo: import('@spoke/contracts').BuildInfo;
}

declare module 'cart/buildInfo' {
  export const buildInfo: import('@spoke/contracts').BuildInfo;
}
