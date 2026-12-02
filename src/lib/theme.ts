// From eatinsta-pos-admin 631c5cb (src/lib/theme.ts), changed for Insights: the key is `ein.theme`,
// because every key this site keeps in a browser starts with `ein.` and sign-out removes them all
// (M2a-R31). Keep the rest in step.
'use client';

import * as React from 'react';
import { browserStore } from '@/lib/browser-store';

const store = browserStore('ein.theme', 'light');

export type Theme = 'light' | 'dark';

export function useTheme(): { theme: Theme; setTheme: (t: Theme) => void } {
  const theme: Theme = store.use() === 'dark' ? 'dark' : 'light';
  return { theme, setTheme: store.set };
}

/** Paints the theme on <html> while the site is open; the sign-in page stays light. */
export function useThemeClass() {
  const { theme } = useTheme();
  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    return () => document.documentElement.classList.remove('dark');
  }, [theme]);
}
