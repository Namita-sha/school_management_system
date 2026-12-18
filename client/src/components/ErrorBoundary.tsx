import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  resetKey?: string; // when this changes, the error clears
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page crashed:', error, info.componentStack);
  }

  componentDidUpdate(prev: Props) {
    if (this.state.hasError && prev.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <h1 className="font-display text-2xl text-sky-deep">Something went wrong</h1>
        <p className="mt-2 text-sm text-gray-600">
          This page hit an unexpected error. Your data is safe.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <button
            onClick={() => this.setState({ hasError: false })}
            className="rounded-md bg-sky-main px-4 py-2 text-white hover:bg-sky-deep"
          >
            Try again
          </button>
          <a href="/" className="rounded-md border border-sky-main px-4 py-2 text-sky-deep">
            Go home
          </a>
        </div>
      </div>
    );
  }
}