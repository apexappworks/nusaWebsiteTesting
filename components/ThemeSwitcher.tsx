'use client';

import { useTheme } from '@/lib/theme/ThemeProvider';
import { Monitor, Sun, Moon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('theme');

  const options = [
    { value: 'system' as const, icon: Monitor, label: t('system') },
    { value: 'light' as const, icon: Sun, label: t('light') },
    { value: 'dark' as const, icon: Moon, label: t('dark') },
  ];

  return (
    <div className="flex items-center gap-1 bg-surface rounded-lg p-1 border border-border">
      {options.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          className={clsx(
            'px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean',
            theme === value
              ? 'bg-card text-text shadow-sm'
              : 'text-muted hover:text-text hover:bg-hover'
          )}
          aria-label={label}
          aria-pressed={theme === value}
        >
          <Icon size={16} />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
