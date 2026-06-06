interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div
      className="glass-card flex items-start gap-4 border-red-500/20 bg-red-500/5 p-5"
      role="alert"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15">
        <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <div>
        <p className="font-semibold text-red-300">Something went wrong</p>
        <p className="mt-1 text-sm text-red-200/70">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-lg bg-red-500/15 px-4 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/25"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
