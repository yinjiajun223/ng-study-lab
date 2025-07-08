import { Routes } from '@angular/router';

export const TOOLS_ROUTES: Routes = [
  // {
  //   path: '',
  //   redirectTo: 'svg-generate',
  //   pathMatch: 'full', // 必须设置 full 确保精确匹配
  // },
  {
    path: 'svg-generate',
    data: { breadcrumb: 'SVG 编辑器' },
    loadComponent: () => import('./svg-generate.component').then((m) => m.SvgGenerateComponent),
  },
  {
    path: 'color-translate',
    data: { breadcrumb: '颜色转换器' },
    loadComponent: () => import('./color-translate.component').then((m) => m.ColorTranslateComponent),
  },
];
