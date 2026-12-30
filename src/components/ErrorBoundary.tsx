import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع في التطبيق.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] p-6" dir="rtl">
          <div className="max-w-md w-full bg-white border border-[#E2E6EC] rounded-lg p-6">
            <h1 className="text-lg font-semibold text-[#0F172A] mb-2">تعذر عرض هذه الصفحة</h1>
            <p className="text-sm text-[#475569] mb-4">
              حدث خطأ تقني غير متوقع. يمكنك إعادة تحميل التطبيق للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
