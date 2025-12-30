/**
 * Auth Interceptor
 * Interceptor que agrega el token JWT a las peticiones HTTP.
 */

import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';

import { AuthService } from '../../features/auth/services/auth.service';

export const authInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // URLs que no requieren autenticación
  const publicUrls = [
    '/contracts/verify',
    '/auth/login',
    '/auth/refresh',
  ];

  // Si es una URL pública, no agregar token
  const isPublicUrl = publicUrls.some(url => request.url.includes(url));
  
  if (isPublicUrl) {
    return next(request);
  }

  // Obtener token actual
  const token = authService.accessToken();

  if (token) {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si es 401, intentar refresh token
      if (error.status === 401 && !request.url.includes('/auth/refresh')) {
        return authService.refreshToken().pipe(
          switchMap(() => {
            const newToken = authService.accessToken();
            const newRequest = request.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            });
            return next(newRequest);
          }),
          catchError((refreshError) => {
            // Si falla el refresh, cerrar sesión
            authService.logout();
            router.navigate(['/auth/login']);
            return throwError(() => refreshError);
          })
        );
      }
      
      return throwError(() => error);
    })
  );
};
