/**
 * Tenant Interceptor
 * Interceptor que agrega headers relacionados con el tenant.
 */

import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { TenantService } from '../services/tenant.service';

export const tenantInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const tenantService = inject(TenantService);

  // URLs públicas que no necesitan header de tenant
  const publicUrls = [
    '/contracts/verify',
  ];

  const isPublicUrl = publicUrls.some(url => request.url.includes(url));

  if (isPublicUrl || !tenantService.isConfigured()) {
    return next(request);
  }

  const config = tenantService.config();
  
  if (config?.organization?.id) {
    request = request.clone({
      setHeaders: {
        'X-Tenant-ID': String(config.organization.id),
      },
    });
  }

  return next(request);
};
