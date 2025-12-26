import { ReactNode } from 'react';
import { X } from 'lucide-react';
import clsx from 'clsx';

interface ChipProps {
  children: ReactNode;
  onRemove?: () => void;
  className?: string;
}

export default function Chip({ children, onRemove, className }: ChipProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-ocean/10 text-ocean',
        className
      )}
    >
      {children}
      {onRemove && (
        <button
          onClick={onRemove}
          className="hover:bg-ocean/20 rounded-full p-0.5 transition-colors"
          aria-label="Remove"
        >
          <X size={14} />
        </button>
      )}
    </span>
  );
}
