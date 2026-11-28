import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-card bg-white p-8 shadow-sm border border-red-200 text-center max-w-xl mx-auto my-8 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-[#B91C1C]">
            <AlertTriangle size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">Something went wrong</h2>
            <p className="text-sm text-[#475569] mt-1">
              An unexpected error occurred while rendering this page. The rest of the dashboard remains operational.
            </p>
          </div>
          {this.state.error?.message && (
            <div className="p-3 bg-red-50 text-[#B91C1C] text-xs font-sans tabular-nums rounded-lg border border-red-100 text-left overflow-x-auto">
              {this.state.error.message}
            </div>
          )}
          <div className="pt-2">
            <Button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#254b73]"
            >
              <RotateCcw size={15} /> Reload Page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
