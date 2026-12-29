import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#122117] text-[#F4EFE5] flex items-center justify-center px-6 py-20">
          <div className="max-w-lg w-full border border-[#F4EFE5]/20 bg-[#1B2E1F] p-8 md:p-10">
            <p className="font-mono text-xs tracking-wider text-[#C9A35A] mb-3">
              Zane Malik Safaris
            </p>
            <h1 className="font-display text-3xl text-[#FFFCF5] mb-4">
              Something interrupted this page.
            </h1>
            <p className="text-sm leading-relaxed text-[#F4EFE5]/80 mb-6">
              Reload the page to continue exploring routes, or return to the
              homepage. If you were trying to save changes in the admin desk,
              please confirm you are signed in with the authorized account.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="min-h-[44px] px-5 py-2.5 bg-[#C9A35A] text-[#122117] font-medium text-sm hover:bg-[#d8b46d] transition-colors cursor-pointer"
              >
                Return home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] px-5 py-2.5 border border-[#F4EFE5]/35 text-[#F4EFE5] font-medium text-sm hover:bg-[#F4EFE5]/10 transition-colors cursor-pointer"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
