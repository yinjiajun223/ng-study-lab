import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { HomeComponent } from './views/home.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: '/home', pathMatch: 'full' },
      { path: 'home', component: HomeComponent },
      { path: 'tools', data: { breadcrumb: '工具' }, loadChildren: () => import('./views/tools/tools.routes').then((m) => m.TOOLS_ROUTES) },
      { path: '**', loadComponent: () => import('./views/errors/not-found.component').then((m) => m.NotFoundComponent) },
    ],
  },

  // { path: 'welcome', loadChildren: () => import('./pages/welcome/welcome.routes').then((m) => m.WELCOME_ROUTES) },
];

console.log('routes', routes);
