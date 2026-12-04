import { recordRemoteLoad } from './remoteLoads';

interface AfterLoadRemoteArgs {
  remote?: { name: string; entry: string };
  error?: unknown;
}

export default function remoteLoadsPlugin() {
  return {
    name: 'spoke-remote-loads',
    afterLoadRemote({ remote, error }: AfterLoadRemoteArgs) {
      if (remote && !error) recordRemoteLoad(remote.name, remote.entry);
    },
  };
}
