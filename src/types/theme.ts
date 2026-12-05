export type ThemePreference = 'dark' | 'light' | 'warm' | 'system';

export type ResolvedTheme = 'dark' | 'light' | 'warm';

export interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
}
