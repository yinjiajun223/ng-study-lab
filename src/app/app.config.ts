import {
  ApplicationConfig,
  importProvidersFrom,
  inject,
  provideAppInitializer,
  provideExperimentalZonelessChangeDetection,
  // provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter, withPreloading } from '@angular/router';

import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import zh from '@angular/common/locales/zh';
// import { FormsModule } from '@angular/forms';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideNzI18n, zh_CN } from 'ng-zorro-antd/i18n';
import { routes } from './app.routes';
import { ThemeService } from './core/base/theme.serve';
import { PreloadingStrategyService } from './core/base/preloading-strategy.service';

registerLocaleData(zh);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withPreloading(PreloadingStrategyService)),
    provideAppInitializer(async () => {
      const themeService = inject(ThemeService);
      await themeService.loadTheme();
    }),
    provideNzI18n(zh_CN),
    importProvidersFrom(),
    provideAnimationsAsync(),
    provideHttpClient(),
    provideExperimentalZonelessChangeDetection(), // 开启zoneless模式
    // provideZoneChangeDetection({ eventCoalescing: true }),
  ],
};
