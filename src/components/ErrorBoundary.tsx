import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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
    let display = error.message || 'Terjadi kesalahan tidak terduga pada aplikasi.';
    if (display.startsWith('{') && display.includes('operationType')) {
      try {
        const parsed = JSON.parse(display) as { error?: string; path?: string };
        display = `Gagal mengakses penyimpanan cloud${parsed.path ? ` (${parsed.path})` : ''}: ${parsed.error || 'Izin tidak mencukupi'}`;
      } catch {
        // Keep raw message
      }
    }
    return { hasError: true, message: display };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F3EF] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-stone-200 rounded-xl p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-semibold text-stone-900 mb-2">
              Terjadi Gangguan
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
