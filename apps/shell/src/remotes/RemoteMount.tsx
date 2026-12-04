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

/** Catches both a failed load and a render error of one Remote, so it fails on its own. */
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
  /** The Remote being mounted, for logs. */
  remote: RemoteName;
  /** Loads the Remote's component. Called again on every retry after a failed load. */
  load: () => Promise<ComponentType>;
  /** Shown while the Remote loads. */
  loading?: ReactNode;
  /** Shown when the Remote fails to load or render. `retry` re-attempts it. */
  fallback: (retry: () => void) => ReactNode;
}

/** Mounts one Remote behind its own error boundary. */
export function RemoteMount({ remote, load, loading = null, fallback }: RemoteMountProps) {
  const [attempt, setAttempt] = useState(0);
  // A fresh lazy per attempt (attempt is a deliberate extra dependency):
  // React.lazy remembers a rejected load forever.
  const RemoteComponent = useMemo(
    () => lazy(() => load().then((component) => ({ default: component }))),
    [load, attempt],
  );

  // After a failed load, loading again really re-fetches the Remote. After a render error the
  // module did load, and the federation runtime would hand back that same broken module, so
  // only a page reload can pick up another version (say, after a Rollback).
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
