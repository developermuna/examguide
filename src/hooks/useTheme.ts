import { useEffect } from 'react';
import type { ThemeMode } from '../types/studyorbit';

export function useThemeEffect(theme: ThemeMode): void {
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      root.classList.toggle('dark', dark);
      try {
        localStorage.setItem('examguid-theme', theme);
        localStorage.removeItem('studyorbit-theme');
      } catch {
        // Ignore storage errors
      }
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', dark ? '#0b0c10' : '#ffffff');
      }
    };

    apply();
    if (theme === 'system') {
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
    return undefined;
  }, [theme]);
}
