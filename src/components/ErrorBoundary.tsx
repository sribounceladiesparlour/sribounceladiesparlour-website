import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error);
    let friendly = 'An unexpected error occurred. Please refresh the page.';
    if (raw.includes('Quota exceeded')) {
      friendly = 'Daily database quota exceeded. Quota resets automatically tomorrow.';
    } else if (raw.includes('Missing or insufficient permissions') || raw.includes('permission')) {
      friendly = 'Access denied for this action. Please sign in with your authorized salon admin account.';
    }
    return { hasError: true, message: friendly };
  }

  override componentDidCatch(error: unknown) {
    console.error('Application ErrorBoundary:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-luxury-ivory p-6 text-dark-text">
          <div className="max-w-md w-full rounded-xl border-2 border-metallic-gold bg-light-surface-container-lowest p-8 text-center space-y-4 shadow-lg">
            <h1 className="font-headline text-headline-md text-deep-plum">
              Sri Bounce Ladies Parlour
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-royal-magenta px-6 py-2.5 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
