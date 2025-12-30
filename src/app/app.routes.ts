/**
 * App Routes
 * Configuración de rutas principal de la aplicación.
 * Implementa guards para verificación de tenant y autenticación.
 */

import { Routes } from '@angular/router';

import { tenantGuard, noTenantGuard } from './core/guards/tenant.guard';
import { authGuard, noAuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Ruta inicial - redirecciona según estado
  {
    path: '',
    redirectTo: 'verify-contract',
    pathMatch: 'full',
  },

  // Verificación de contrato (sin tenant configurado)
  {
    path: 'verify-contract',
    loadComponent: () =>
      import('./features/auth/pages/verify-contract/verify-contract.page').then(
        (m) => m.VerifyContractPage
      ),
    canActivate: [noTenantGuard],
  },

  // Auth routes (con tenant configurado)
  {
    path: 'auth',
    canActivate: [tenantGuard],
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/pages/login/login.page').then(
            (m) => m.LoginPage
          ),
        canActivate: [noAuthGuard],
      },
    ],
  },

  // Tabs layout (requiere autenticación)
  {
    path: 'tabs',
    loadChildren: () =>
      import('./layout/tabs/tabs.routes').then((m) => m.TABS_ROUTES),
    canActivate: [tenantGuard, authGuard],
  },

  // Rutas legacy - redireccionan a tabs
  {
    path: 'dashboard',
    redirectTo: 'tabs/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'sales',
    redirectTo: 'tabs/sales',
    pathMatch: 'prefix',
  },
  {
    path: 'schedule',
    redirectTo: 'tabs/schedule',
    pathMatch: 'prefix',
  },

  // Wildcard - redirecciona a verificación
  {
    path: '**',
    redirectTo: 'verify-contract',
  },
];
