/**
 * What this Remote says about the build that is running, exposed as
 * `./buildInfo`. Owned by this Remote: the Shell declares the shape it expects
 * on its side, so no type is shared between them (ADR-0001).
 */
export interface BuildInfo {
  /** Semver, from this Remote's package.json. */
  version: string;
  /** Short git commit this Remote was built from. */
  commit: string;
  /** ISO 8601 timestamp of the build. */
  builtAt: string;
}

/** Injected by rsbuild.config.ts at build time. */
export const buildInfo: BuildInfo = __BUILD_INFO__;
