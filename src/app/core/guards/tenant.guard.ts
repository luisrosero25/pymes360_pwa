/**
 * Tenant Guard
 * Guard que verifica si el tenant está configurado.
 * Redirige a verificación de contrato si no hay configuración.
 */

import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { TenantService } from '../services/tenant.service';

export const tenantGuard: CanActivateFn = async () => {
  const tenantService = inject(TenantService);
  const router = inject(Router);

  // Esperar inicialización del tenant
  const isConfigured = await tenantService.initialize();

  if (!isConfigured) {
    router.navigate(['/verify-contract']);
    return false;
  }

  return true;
};

/**
 * Guard inverso: Solo permite acceso si NO hay tenant configurado.
 * Útil para la página de verificación de contrato.
 */
export const noTenantGuard: CanActivateFn = async () => {
  const tenantService = inject(TenantService);
  const router = inject(Router);

  const isConfigured = await tenantService.initialize();

  if (isConfigured) {
    router.navigate(['/auth/login']);
    return false;
  }

  return true;
};
