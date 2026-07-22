import { Injectable, signal } from '@angular/core';

export enum ThemeType {
  dark = 'dark',
  default = 'default',
}

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  readonly currentTheme = signal(this.getInitialTheme());

  private reverseTheme(theme: string): ThemeType {
    return theme === ThemeType.dark ? ThemeType.default : ThemeType.dark;
  }

  private removeUnusedTheme(theme: ThemeType): void {
    document.documentElement.classList.remove(theme);
    const removedThemeStyle = document.getElementById(theme);
    if (removedThemeStyle) {
      document.head.removeChild(removedThemeStyle);
    }
  }

  private loadCss(href: string, id: string): Promise<Event> {
    const existingStyle = document.getElementById(id);
    if (existingStyle) {
      return Promise.resolve(new Event('load'));
    }

    return new Promise((resolve, reject) => {
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = href;
      style.id = id;
      style.onload = resolve;
      style.onerror = reject;
      document.head.append(style);
    });
  }

  public loadTheme(firstLoad = true): Promise<Event> {
    const theme = this.currentTheme();
    if (firstLoad) {
      document.documentElement.classList.add(theme);
    }
    return new Promise<Event>((resolve, reject) => {
      this.loadCss(`${theme}.css`, theme).then(
        (e) => {
          if (!firstLoad) {
            document.documentElement.classList.add(theme);
          }
          this.removeUnusedTheme(this.reverseTheme(theme));
          resolve(e);
        },
        (e) => reject(e),
      );
    });
  }

  public toggleTheme(): Promise<Event> {
    const theme = this.reverseTheme(this.currentTheme());
    this.currentTheme.set(theme);
    localStorage.setItem('ng-study-lab-theme', theme);
    return this.loadTheme(false);
  }

  private getInitialTheme(): ThemeType {
    const savedTheme = localStorage.getItem('ng-study-lab-theme');
    if (savedTheme === ThemeType.dark || savedTheme === ThemeType.default) {
      return savedTheme;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? ThemeType.dark : ThemeType.default;
  }
}
