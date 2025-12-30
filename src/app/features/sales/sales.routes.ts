/**
 * Sales Module Routes
 * Rutas del módulo de ventas con todas las funcionalidades.
 */

import { Routes } from '@angular/router';

export const SALES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/sales-list/sales-list.page').then(m => m.SalesListPage),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/sales-dashboard/sales-dashboard.page').then(
        m => m.SalesDashboardPage
      ),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/sale-create/sale-create.page').then(m => m.SaleCreatePage),
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./pages/products-list/products-list.page').then(
        m => m.ProductsListPage
      ),
  },
  {
    path: 'customers',
    loadComponent: () =>
      import('./pages/customers-list/customers-list.page').then(
        m => m.CustomersListPage
      ),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/sale-detail/sale-detail.page').then(m => m.SaleDetailPage),
  },
];
