import { Routes } from '@angular/router';
import { SvgGenerateComponent } from './svg-generate.component';

export const TOOLS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'svg-generate',
    pathMatch: 'full', // 必须设置 full 确保精确匹配
  },
  { path: 'svg-generate', data: { breadcrumb: 'SVG 编辑器' }, component: SvgGenerateComponent },
];
