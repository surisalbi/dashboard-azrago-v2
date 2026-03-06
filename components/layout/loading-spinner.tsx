// components/layout/loading-spinner.tsx

import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  variant?: 'spinner' | 'dots' | 'pulse';
  size?: number;
  className?: string;
  color?: string;
}

export default function LoadingSpinner({
  variant = 'spinner',
  size = 24,
  className = '',
  color = 'text-blue-600',
}: LoadingSpinnerProps) {
  if (variant === 'dots') {
    return (
      <div className={`flex items-center justify-center space-x-1 ${className}`}>
        <div
          className={`w-2 h-2 bg-current rounded-full animate-bounce ${color}`}
          style={{ animationDelay: '0ms' }}
        />
        <div
          className={`w-2 h-2 bg-current rounded-full animate-bounce ${color}`}
          style={{ animationDelay: '150ms' }}
        />
        <div
          className={`w-2 h-2 bg-current rounded-full animate-bounce ${color}`}
          style={{ animationDelay: '300ms' }}
        />
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className={`w-${size} h-${size} bg-current rounded-full ${color}`} />
      </div>
    );
  }

  // Default: spinner
  return <Loader2 className={`animate-spin ${color} ${className}`} size={size} />;
}
