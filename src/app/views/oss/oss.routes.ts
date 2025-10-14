import { Routes } from '@angular/router';
import { OssIndexComponent } from './oss-index.component';

export const TOOLS_ROUTES: Routes = [
  {
    path: '',
    component: OssIndexComponent,
  },
  { path: 'upload', data: { breadcrumb: 'OSS 上传' }, loadComponent: () => import('./oss-upload.component').then((m) => m.OssUploadComponent) },
  { path: 'list', data: { breadcrumb: 'OSS 列表' }, loadComponent: () => import('./oss-list.component').then((m) => m.OssListComponent) },
];
