import { Routes } from '@angular/router';
import { ToolsIndexComponent } from './tools-index.component';

export const TOOLS_ROUTES: Routes = [
  {
    path: '',
    component: ToolsIndexComponent,
  },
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
