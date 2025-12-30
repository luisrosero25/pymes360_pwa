/**
 * Auth Guard
 * Guard que verifica si el usuario está autenticado.
 * Redirige a login si no hay sesión activa.
 */

import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';

export const authGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Esperar inicialización del servicio de auth
  await authService.initialize();

  if (!authService.isAuthenticated()) {
    router.navigate(['/auth/login']);
    return false;
  }

  return true;
};

/**
 * Guard inverso: Solo permite acceso si NO está autenticado.
 * Útil para páginas de login y registro.
 */
export const noAuthGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  await authService.initialize();

  if (authService.isAuthenticated()) {
    router.navigate(['/tabs/dashboard']);
    return false;
  }

  return true;
};
