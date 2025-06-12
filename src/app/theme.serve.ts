import { Injectable } from '@angular/core';

export interface ThemeItem {
  name: string;
  value: ThemeType;
  firstLoad: boolean;
}

export enum ThemeType {
  DARK = 'dark',
  DEFAULT = 'default',
  COMPACT = 'compact',
  ALI = 'ali',
}

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  currentTheme = ThemeType.DEFAULT;
  preTheme: ThemeType | undefined;

  themeList: ThemeItem[] = [
    { name: '默认主题', value: ThemeType.DEFAULT, firstLoad: false },
    { name: '暗色主题', value: ThemeType.DARK, firstLoad: true },
    { name: '紧凑主题', value: ThemeType.COMPACT, firstLoad: true },
    { name: '阿里主题', value: ThemeType.ALI, firstLoad: true },
  ];

  constructor() {}

  private removeUnusedTheme(theme: ThemeType): void {
    document.documentElement.classList.remove(theme);
    const removedThemeStyle = document.getElementById(theme);
    if (removedThemeStyle) {
      document.head.removeChild(removedThemeStyle);
    }
  }

  private loadCss(href: string, id: string): Promise<Event> {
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

  public loadTheme(theme: ThemeType, firstLoad = false): Promise<Event> {
    const themeChange = this.preTheme !== theme;

    // 切换主题时更新themeList中的firstLoad状态
    this.themeList.forEach((item) => {
      if (item.value === theme) {
        item.firstLoad = false;
      }
    });

    if (firstLoad && themeChange) {
      document.documentElement.classList.remove(this.preTheme as ThemeType);
    }

    document.documentElement.classList.add(theme);

    return new Promise<Event>((resolve, reject) => {
      this.loadCss(`${theme}.css`, theme).then(
        (e) => {
          if (themeChange) {
            this.removeUnusedTheme(this.preTheme as ThemeType);
          }

          this.preTheme = theme;
          this.currentTheme = theme;
          resolve(e);
        },
        (e) => reject(e),
      );
    });
  }
}
