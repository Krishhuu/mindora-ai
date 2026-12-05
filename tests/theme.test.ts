import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getStoredTheme,
  isThemePreference,
  resolveTheme,
  saveThemePreference,
} from '@/lib/theme';

describe('theme utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('validates supported theme preferences', () => {
    expect(isThemePreference('dark')).toBe(true);
    expect(isThemePreference('light')).toBe(true);
    expect(isThemePreference('warm')).toBe(true);
    expect(isThemePreference('system')).toBe(true);
    expect(isThemePreference('purple')).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });

  it('defaults to system when storage is empty or invalid', () => {
    expect(getStoredTheme()).toBe('system');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'invalid-theme');
    expect(getStoredTheme()).toBe('system');
  });

  it('persists and reads theme preferences', () => {
    saveThemePreference('warm');
    expect(getStoredTheme()).toBe('warm');
  });

  it('resolves explicit themes directly and system via matchMedia', () => {
    expect(resolveTheme('dark')).toBe('dark');
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('warm')).toBe('warm');

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    expect(resolveTheme('system')).toBe('dark');
  });

  it('applies data-theme and color-scheme to documentElement', () => {
    applyThemeToDocument('warm');
    expect(document.documentElement.getAttribute('data-theme')).toBe('warm');
    expect(document.documentElement.style.colorScheme).toBe('light');

    applyThemeToDocument('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });
});
