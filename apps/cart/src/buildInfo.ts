import type { BuildInfo } from '@spoke/contracts';

/** Injected by rsbuild.config.ts at build time. */
export const buildInfo: BuildInfo = __BUILD_INFO__;
