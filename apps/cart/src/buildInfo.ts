export interface BuildInfo {
  version: string;
  commit: string;
  builtAt: string;
}

export const buildInfo: BuildInfo = __BUILD_INFO__;
