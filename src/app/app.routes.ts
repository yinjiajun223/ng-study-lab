import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      // 未来可以在这里添加更多路由
      // { path: 'components', component: ComponentsComponent },
      // { path: 'forms', component: FormsComponent },
      // { path: 'charts', component: ChartsComponent },
      // { path: 'tables', component: TablesComponent },
      // { path: 'settings', component: SettingsComponent },
    ],
  },
  // { path: 'welcome', loadChildren: () => import('./pages/welcome/welcome.routes').then((m) => m.WELCOME_ROUTES) },
];
