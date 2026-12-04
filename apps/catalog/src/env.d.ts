/// <reference types="@rsbuild/core/types" />

declare const __BUILD_INFO__: import('./buildInfo').BuildInfo;

/** Set from CATALOG_BREAK at build time. 'render' makes the Catalog throw on render (README). */
declare const __CATALOG_BREAK__: string;
