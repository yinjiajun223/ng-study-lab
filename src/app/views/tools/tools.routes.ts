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
    path: 'stream-response',
    data: { breadcrumb: '流式响应分析器' },
    loadComponent: () => import('./stream-response/stream-response.component').then((m) => m.StreamResponseComponent),
  },
];
