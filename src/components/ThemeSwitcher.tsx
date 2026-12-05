import { Monitor, Moon, Sun, Sunrise, type LucideIcon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import type { ThemePreference } from '@/types/theme';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  Icon: LucideIcon;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'warm', label: 'Warm', Icon: Sunrise },
  { value: 'system', label: 'System', Icon: Monitor },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className="inline-flex items-center rounded-xl border border-border/80 bg-bg/50 p-0.5"
    >
      {THEME_OPTIONS.map(({ value, label, Icon }) => {
        const isActive = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={isActive}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
              isActive
                ? 'bg-accent text-accent-ink'
                : 'text-text/75 hover:bg-surface-elevated/70 hover:text-text'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
