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

interface BoundaryProps {
  remote: string;
  fallback: ReactNode;
  children: ReactNode;
}

/** Catches both a failed load and a render error of one Remote, so it fails on its own. */
class RemoteBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error(`Shell: the ${this.props.remote} Remote failed`, error, info.componentStack);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface RemoteMountProps {
  /** The Remote's name, for logs. */
  remote: string;
  /** Loads the Remote's component. Called again on every retry. */
  load: () => Promise<ComponentType>;
  /** Shown while the Remote loads. */
  loading?: ReactNode;
  /** Shown when the Remote fails to load or render. `retry` re-attempts loading. */
  fallback: (retry: () => void) => ReactNode;
}

/** Mounts one Remote behind its own error boundary. */
export function RemoteMount({ remote, load, loading = null, fallback }: RemoteMountProps) {
  const [attempt, setAttempt] = useState(0);
  // A fresh lazy per attempt (attempt is a deliberate extra dependency):
  // React.lazy remembers a rejected load forever.
  const Remote = useMemo(
    () => lazy(() => load().then((component) => ({ default: component }))),
    [load, attempt],
  );
  const retry = () => setAttempt((n) => n + 1);

  return (
    <RemoteBoundary key={attempt} remote={remote} fallback={fallback(retry)}>
      <Suspense fallback={loading}>
        <Remote />
      </Suspense>
    </RemoteBoundary>
  );
}
