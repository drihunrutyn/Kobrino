import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="izba-frame mx-auto my-12 max-w-xl rounded-xl bg-[#19130F] p-8 text-center">
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#E7B764]">
            Сбой в цифровой избе
          </p>
          <h1 className="mt-3 font-display text-3xl text-[#FAF2E3]">
            Изба погасла. Что-то сломалось — перезапустите свет.
          </h1>
          <p className="mt-3 font-book text-sm leading-relaxed text-[#D8CBB6]">
            Ваш прогресс в клубке сохраняется в памяти браузера и вернётся после перезагрузки.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 inline-flex items-center justify-center rounded-md bg-[#E7B764] px-5 py-2.5 font-ui text-sm font-medium text-[#14100D] transition-colors hover:bg-[#F3D28C]"
          >
            Перезапустить избу
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
