import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Đã xảy ra lỗi ngoài ý muốn.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F6FAFE] dark:bg-[#0B1420] text-[#172536] dark:text-[#EDF4FC]">
          <div className="max-w-lg w-full bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] rounded-2xl p-8 space-y-5">
            <div className="flex items-center gap-3 text-[#C2410C] dark:text-[#FDBA74]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-xl font-bold">Không thể tải dữ liệu</h2>
            </div>
            <p className="text-sm leading-relaxed text-[#475B73] dark:text-[#9BB0C9]">
              Hệ thống vừa gặp sự cố khi kết nối hoặc kiểm tra quyền truy cập dữ liệu. Vui lòng thử tải lại trang.
            </p>
            <div className="p-3 rounded-xl bg-[#F0F7FF] dark:bg-[#18283D] text-xs font-numeric break-all text-[#364A61] dark:text-[#BFD1E5]">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tải lại trang</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
