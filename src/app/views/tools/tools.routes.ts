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
    loadComponent: () => import('./svg-generate/svg-generate.component').then((m) => m.SvgGenerateComponent),
  },
  {
    path: 'stream-response',
    data: { breadcrumb: '流式响应分析器' },
    loadComponent: () => import('./stream-response/stream-response.component').then((m) => m.StreamResponseComponent),
  },
  {
    path: 'jwt-inspector',
    data: { breadcrumb: 'JWT 解析器' },
    loadComponent: () => import('./jwt-inspector/jwt-inspector.component').then((m) => m.JwtInspectorComponent),
  },
  {
    path: 'timestamp-converter',
    data: { breadcrumb: '时间戳转换器' },
    loadComponent: () => import('./timestamp-converter/timestamp-converter.component').then((m) => m.TimestampConverterComponent),
  },
  {
    path: 'codec-workbench',
    data: { breadcrumb: '编码解码工作台' },
    loadComponent: () => import('./codec-workbench/codec-workbench.component').then((m) => m.CodecWorkbenchComponent),
  },
  {
    path: 'markdown-preview',
    data: { breadcrumb: 'Markdown 实时预览' },
    loadComponent: () => import('./markdown-preview/markdown-preview.component').then((m) => m.MarkdownPreviewComponent),
  },
  {
    path: 'html-preview',
    data: { breadcrumb: 'HTML 页面预览' },
    loadComponent: () => import('./html-preview/html-preview.component').then((m) => m.HtmlPreviewComponent),
  },
];
