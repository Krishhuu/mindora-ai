import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface-elevated p-5 shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
