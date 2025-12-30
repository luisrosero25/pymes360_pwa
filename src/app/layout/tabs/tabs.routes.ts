/**
 * Tabs Routes
 * Rutas hijas para el layout de tabs.
 */

import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const TABS_ROUTES: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('../../features/dashboard/pages/dashboard/dashboard.page').then(
            (m) => m.DashboardPage
          ),
      },
      {
        path: 'sales',
        loadChildren: () =>
          import('../../features/sales/sales.routes').then((m) => m.SALES_ROUTES),
      },
      {
        path: 'schedule',
        loadChildren: () =>
          import('../../features/schedule/schedule.routes').then(
            (m) => m.SCHEDULE_ROUTES
          ),
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('../../features/sales/pages/customers-list/customers-list.page').then(
            (m) => m.CustomersListPage
          ),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('../../features/sales/pages/products-list/products-list.page').then(
            (m) => m.ProductsListPage
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('../../features/coming-soon/coming-soon.page').then(
            (m) => m.ComingSoonPage
          ),
        data: { title: 'Reportes', icon: 'stats-chart-outline' },
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('../../features/profile/pages/profile/profile.page').then(
            (m) => m.ProfilePage
          ),
      },
    ],
  },
];
