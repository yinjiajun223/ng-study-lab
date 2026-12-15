import { Injectable, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'ng-study-lab-theme';

export enum ThemeType {
  dark = 'dark',
  default = 'default',
}

type ThemePreference = ThemeType | 'system';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly pendingStyles = new Map<ThemeType, Promise<HTMLLinkElement>>();
  private loadVersion = 0;

  readonly preference = signal<ThemePreference>(this.getInitialPreference());
  readonly currentTheme = signal<ThemeType>(this.resolveTheme());

  constructor() {
    this.colorScheme.addEventListener('change', () => {
      if (this.preference() === 'system') {
        void this.loadTheme(false);
      }
    });
  }

  async loadTheme(firstLoad = true): Promise<void> {
    const theme = this.resolveTheme();
    const version = ++this.loadVersion;

    if (firstLoad) {
      document.documentElement.classList.add(theme);
    }

    const style = await this.loadCss(theme);
    if (version !== this.loadVersion) {
      if (style.media === 'not all' && this.resolveTheme() !== theme) {
        style.remove();
      }
      return;
    }

    style.media = 'all';
    document.documentElement.classList.add(theme);
    this.currentTheme.set(theme);
    const unusedTheme = theme === ThemeType.dark ? ThemeType.default : ThemeType.dark;
    document.documentElement.classList.remove(unusedTheme);
    if (!this.pendingStyles.has(unusedTheme)) {
      document.getElementById(unusedTheme)?.remove();
    }
  }

  setPreference(value: string): void {
    if (value !== 'system' && value !== ThemeType.dark && value !== ThemeType.default) {
      return;
    }

    this.preference.set(value);
    if (value === 'system') {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, value);
    }
    void this.loadTheme(false);
  }

  private resolveTheme(): ThemeType {
    const preference = this.preference();
    return preference === 'system' ? (this.colorScheme.matches ? ThemeType.dark : ThemeType.default) : preference;
  }

  private getInitialPreference(): ThemePreference {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === ThemeType.dark || savedTheme === ThemeType.default ? savedTheme : 'system';
  }

  private loadCss(theme: ThemeType): Promise<HTMLLinkElement> {
    const existingStyle = document.getElementById(theme) as HTMLLinkElement | null;
    const pending = this.pendingStyles.get(theme);
    if (pending) {
      return pending;
    }
    if (existingStyle) {
      return Promise.resolve(existingStyle);
    }

    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = theme + '.css';
    style.id = theme;
    style.media = 'not all';
    const loading = new Promise<HTMLLinkElement>((resolve, reject) => {
      style.onload = () => resolve(style);
      style.onerror = () => {
        style.remove();
        reject(new Error('主题样式加载失败：' + theme + '.css'));
      };
    });
    this.pendingStyles.set(theme, loading);
    void loading.finally(() => this.pendingStyles.delete(theme)).catch(() => undefined);
    document.head.append(style);
    return loading;
  }
}
