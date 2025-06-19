import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { HomeComponent } from './views/home.component';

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
      { path: 'oss', data: { breadcrumb: 'OSS' }, loadChildren: () => import('./views/oss/oss.routes').then((m) => m.TOOLS_ROUTES) },
      { path: '**', loadComponent: () => import('./views/errors/not-found.component').then((m) => m.NotFoundComponent) },
    ],
  },
];
