import type { ReactNode } from 'react';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Simple server-side theme provider wrapper
  // No client-side state needed yet - future theme switching will be added as a separate client boundary
  return <>{children}</>;
}
