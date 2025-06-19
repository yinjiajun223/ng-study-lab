import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { HomeComponent } from './views/home.component';
import { OssGuard } from './views/oss/guard/oss-guard.guard';
import { NzModalService } from 'ng-zorro-antd/modal';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: '/home', pathMatch: 'full' },
      { path: 'home', data: { preload: true }, component: HomeComponent },
      {
        path: 'tools',
        data: { breadcrumb: '工具', preload: false },
        loadChildren: () => import('./views/tools/tools.routes').then((m) => m.TOOLS_ROUTES),
      },
      {
        path: 'oss',
        providers: [NzModalService],
        canActivateChild: [OssGuard],
        data: { breadcrumb: 'OSS' },
        loadChildren: () => import('./views/oss/oss.routes').then((m) => m.TOOLS_ROUTES),
      },
      { path: '**', loadComponent: () => import('./views/errors/not-found.component').then((m) => m.NotFoundComponent) },
    ],
  },
];
