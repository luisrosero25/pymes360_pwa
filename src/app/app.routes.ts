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
      import('./features/auth/pages/verify-contract/verify-contract.page')
        .then(m => m.VerifyContractPage),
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
          import('./features/auth/pages/login/login.page')
            .then(m => m.LoginPage),
        canActivate: [noAuthGuard],
      },
    ],
  },

  // Dashboard (requiere autenticación)
  {
    path: 'dashboard',
    loadComponent: () => 
      import('./features/dashboard/pages/dashboard/dashboard.page')
        .then(m => m.DashboardPage),
    canActivate: [tenantGuard, authGuard],
  },

  // Rutas futuras de módulos
  {
    path: 'sales',
    loadChildren: () => 
      import('./features/sales/sales.routes')
        .then(m => m.SALES_ROUTES),
    canActivate: [tenantGuard, authGuard],
  },

  // Módulo de Agenda
  {
    path: 'schedule',
    loadChildren: () => 
      import('./features/schedule/schedule.routes')
        .then(m => m.SCHEDULE_ROUTES),
    canActivate: [tenantGuard, authGuard],
  },

  // Wildcard - redirecciona a verificación
  {
    path: '**',
    redirectTo: 'verify-contract',
  },
];
