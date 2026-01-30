import React from 'react';

export interface LoadingStateProps {
  message?: string;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = '分析中…',
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 rounded-xl border border-slate-600 bg-slate-900/50 py-12 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-ea-blue/30" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-ea-blue" />
      </div>
      <p className="text-sm font-medium text-slate-300">{message}</p>
    </div>
  );
};
