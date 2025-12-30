/**
 * Routes for Schedule Module
 */

import { Routes } from '@angular/router';

export const SCHEDULE_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'appointments',
    pathMatch: 'full',
  },
  {
    path: 'appointments',
    loadComponent: () =>
      import('./pages/appointments-list/appointments-list.page').then(
        (m) => m.AppointmentsListPage
      ),
  },
  {
    path: 'appointments/new',
    loadComponent: () =>
      import('./pages/appointment-create/appointment-create.page').then(
        (m) => m.AppointmentCreatePage
      ),
  },
  {
    path: 'appointments/:id',
    loadComponent: () =>
      import('./pages/appointment-detail/appointment-detail.page').then(
        (m) => m.AppointmentDetailPage
      ),
  },
];
