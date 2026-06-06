interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message = 'Loading dashboard data…' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-32" role="status">
      <div className="relative">
        <div className="h-14 w-14 rounded-full border-2 border-indigo-500/20" />
        <div className="absolute inset-0 h-14 w-14 animate-spin rounded-full border-2 border-transparent border-t-indigo-500" />
      </div>
      <p className="mt-5 text-sm font-medium text-dashboard-muted">{message}</p>
    </div>
  );
}
