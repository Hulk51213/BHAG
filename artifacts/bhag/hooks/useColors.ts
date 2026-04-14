import { useContext } from 'react';
import { ThemeColors, THEMES, DEFAULT_THEME_ID } from '@/constants/colors';
import { AppContext } from '@/contexts/AppContext';

export function useColors(): ThemeColors {
  try {
    const ctx = useContext(AppContext);
    if (ctx) return ctx.theme;
  } catch {
    // outside provider
  }
  return THEMES[DEFAULT_THEME_ID];
}
