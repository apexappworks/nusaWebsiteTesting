'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface FavoritesContextType {
  ids: Set<string>;
  isFav: (id: string) => boolean;
  toggle: (id: string) => void;
  clear: () => void;
}

const FavoritesContext = createContext<FavoritesContextType>({
  ids: new Set(),
  isFav: () => false,
  toggle: () => {},
  clear: () => {},
});

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('nusa-favorites-v1');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setIds(new Set(Array.isArray(parsed) ? parsed : []));
      } catch (e) {
        console.error('Failed to parse favorites', e);
      }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('nusa-favorites-v1', JSON.stringify(Array.from(ids)));
    }
  }, [ids, mounted]);

  const isFav = (id: string) => ids.has(id);

  const toggle = (id: string) => {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const clear = () => setIds(new Set());

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <FavoritesContext.Provider value={{ ids, isFav, toggle, clear }}>
      {children}
    </FavoritesContext.Provider>
  );
}
