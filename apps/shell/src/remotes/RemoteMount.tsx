import {
  Component,
  type ComponentType,
  type ErrorInfo,
  lazy,
  type ReactNode,
  Suspense,
  useMemo,
  useState,
} from 'react';
import { RemoteLoadError } from './loadRemoteExport';
import type { RemoteName } from './remotes';

type Failure = 'load' | 'render';

interface BoundaryProps {
  remote: RemoteName;
  fallback: (failure: Failure) => ReactNode;
  children: ReactNode;
}

class RemoteBoundary extends Component<BoundaryProps, { failure: Failure | null }> {
  state: { failure: Failure | null } = { failure: null };

  static getDerivedStateFromError(error: unknown) {
    return { failure: error instanceof RemoteLoadError ? 'load' : 'render' };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error(`Shell: the ${this.props.remote} Remote failed`, error, info.componentStack);
  }

  render() {
    return this.state.failure ? this.props.fallback(this.state.failure) : this.props.children;
  }
}

interface RemoteMountProps {
  remote: RemoteName;
  load: () => Promise<ComponentType>;
  loading?: ReactNode;
  fallback: (retry: () => void) => ReactNode;
}

export function RemoteMount({ remote, load, loading = null, fallback }: RemoteMountProps) {
  const [attempt, setAttempt] = useState(0);
  const RemoteComponent = useMemo(
    () => lazy(() => load().then((component) => ({ default: component }))),
    [load, attempt],
  );

  const retryAfter = (failure: Failure) =>
    failure === 'load' ? () => setAttempt((n) => n + 1) : () => window.location.reload();

  return (
    <RemoteBoundary key={attempt} remote={remote} fallback={(failure) => fallback(retryAfter(failure))}>
      <Suspense fallback={loading}>
        <RemoteComponent />
      </Suspense>
    </RemoteBoundary>
  );
}
