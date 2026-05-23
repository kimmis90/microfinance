"use client";

import { useEffect, type ReactNode } from 'react';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  useEffect(() => {
    // The theme provider is currently a simple wrapper for future theme state.
    // Keep content visible immediately to avoid blank-screen issues during hydration.
  }, []);

  return <div className="min-h-screen">{children}</div>;
}
