import { recordRemoteLoad } from './remoteLoads';

/** The slice of the Module Federation runtime plugin API this plugin uses. */
interface AfterLoadRemoteArgs {
  remote?: { name: string; entry: string };
  error?: unknown;
}

/**
 * Module Federation runtime plugin (registered in rsbuild.config.ts).
 * The entry it records is whatever the runtime actually resolved: the local dev
 * URL in development, the Zephyr URL once Zephyr has rewritten the remotes.
 */
export default function remoteLoadsPlugin() {
  return {
    name: 'spoke-remote-loads',
    afterLoadRemote({ remote, error }: AfterLoadRemoteArgs) {
      if (remote && !error) recordRemoteLoad(remote.name, remote.entry);
    },
  };
}
