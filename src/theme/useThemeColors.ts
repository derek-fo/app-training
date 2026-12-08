import { Uniwind, useUniwind } from 'uniwind';
import { PALETTE, type ThemeMode } from './tokens';

export function useThemeColors() {
  const { theme } = useUniwind();
  const mode: ThemeMode = theme === 'light' ? 'light' : 'dark';
  const colors = PALETTE[mode];

  const toggleTheme = () => {
    Uniwind.setTheme(mode === 'dark' ? 'light' : 'dark');
  };

  return {
    mode,
    isDark: mode === 'dark',
    colors,
    toggleTheme,
    setTheme: (next: ThemeMode) => Uniwind.setTheme(next),
  };
}
