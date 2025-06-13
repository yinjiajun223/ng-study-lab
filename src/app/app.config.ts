import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import zh from '@angular/common/locales/zh';
import { FormsModule } from '@angular/forms';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideNzI18n, zh_CN } from 'ng-zorro-antd/i18n';
// import { provideNzIcons } from 'ng-zorro-antd/icon';
import { routes } from './app.routes';
import { ThemeService, ThemeType } from './theme.serve';
// import { AccountBookFill, AlertFill, AlertOutline } from '@ant-design/icons-angular/icons';

registerLocaleData(zh);

// 引入全部的图标，不推荐 ❌
// import { IconDefinition } from '@ant-design/icons-angular';
// import * as AllIcons from '@ant-design/icons-angular/icons';

// const antDesignIcons = AllIcons as Record<string, IconDefinition>;
// const icons: IconDefinition[] = Object.keys(antDesignIcons).map((key) => antDesignIcons[key]);
// const icons: IconDefinition[] = [AccountBookFill, AlertOutline, AlertFill];

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // provideNzIcons(icons),
    provideNzI18n(zh_CN),
    importProvidersFrom(FormsModule),
    provideAnimationsAsync(),
    provideHttpClient(),
    provideAppInitializer(() => {
      const themeService = inject(ThemeService);
      themeService.loadTheme(ThemeType.DEFAULT, true);
    }),
  ],
};
