import { Routes } from '@angular/router';

export const TOOLS_ROUTES: Routes = [
  { path: '', redirectTo: 'upload', pathMatch: 'full' },
  { path: 'upload', data: { breadcrumb: 'OSS 上传' }, loadComponent: () => import('./oss-upload.component').then((m) => m.OssUploadComponent) },
];
