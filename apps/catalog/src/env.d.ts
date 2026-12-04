/// <reference types="@rsbuild/core/types" />

declare const __BUILD_INFO__: import('./buildInfo').BuildInfo;

/** True when built with CATALOG_BROKEN=true: the Catalog throws on render (README). */
declare const __CATALOG_BROKEN__: boolean;
