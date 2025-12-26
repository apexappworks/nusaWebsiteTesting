import { ReactNode } from 'react';
import clsx from 'clsx';

interface BadgeProps {
  color?: 'green' | 'amber' | 'rose' | 'blue' | 'zinc';
  children: ReactNode;
  className?: string;
}

export default function Badge({ color = 'zinc', children, className }: BadgeProps) {
  const colors = {
    green: 'bg-green-100 text-green-800',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-rose-100 text-rose-800',
    blue: 'bg-blue-100 text-blue-800',
    zinc: 'bg-zinc-100 text-zinc-800',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        colors[color],
        className
      )}
    >
      {children}
    </span>
  );
}
