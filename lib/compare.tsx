'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CompareContextType {
  ids: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  isSelected: (id: string) => boolean;
  canAdd: boolean;
}

const CompareContext = createContext<CompareContextType>({
  ids: [],
  add: () => {},
  remove: () => {},
  clear: () => {},
  isSelected: () => false,
  canAdd: true,
});

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within CompareProvider');
  }
  return context;
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('nusa-compare-v1');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setIds(Array.isArray(parsed) ? parsed.slice(0, 3) : []);
      } catch (e) {
        console.error('Failed to parse compare', e);
      }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('nusa-compare-v1', JSON.stringify(ids));
    }
  }, [ids, mounted]);

  const add = (id: string) => {
    setIds((prev) => {
      if (prev.includes(id) || prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const remove = (id: string) => {
    setIds((prev) => prev.filter((i) => i !== id));
  };

  const clear = () => setIds([]);

  const isSelected = (id: string) => ids.includes(id);

  const canAdd = ids.length < 3;

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <CompareContext.Provider value={{ ids, add, remove, clear, isSelected, canAdd }}>
      {children}
    </CompareContext.Provider>
  );
}
