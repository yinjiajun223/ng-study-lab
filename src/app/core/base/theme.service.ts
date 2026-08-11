import { Injectable, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'ng-study-lab-theme';

export enum ThemeType {
  dark = 'dark',
  default = 'default',
}

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  readonly currentTheme = signal<ThemeType>(this.getInitialTheme());

  async loadTheme(firstLoad = true): Promise<void> {
    const theme = this.currentTheme();

    if (firstLoad) {
      document.documentElement.classList.add(theme);
    }

    await this.loadCss(`${theme}.css`, theme);

    if (!firstLoad) {
      document.documentElement.classList.add(theme);
    }
    this.removeUnusedTheme(this.reverseTheme(theme));
  }

  toggleTheme(): Promise<void> {
    const theme = this.reverseTheme(this.currentTheme());
    this.currentTheme.set(theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    return this.loadTheme(false);
  }

  private reverseTheme(theme: ThemeType): ThemeType {
    return theme === ThemeType.dark ? ThemeType.default : ThemeType.dark;
  }

  private removeUnusedTheme(theme: ThemeType): void {
    document.documentElement.classList.remove(theme);
    document.getElementById(theme)?.remove();
  }

  private loadCss(href: string, id: string): Promise<void> {
    if (document.getElementById(id)) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = href;
      style.id = id;
      style.onload = () => resolve();
      style.onerror = () => reject(new Error(`主题样式加载失败：${href}`));
      document.head.append(style);
    });
  }

  private getInitialTheme(): ThemeType {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === ThemeType.dark || savedTheme === ThemeType.default) {
      return savedTheme;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? ThemeType.dark : ThemeType.default;
  }
}
