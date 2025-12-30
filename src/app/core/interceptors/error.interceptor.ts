/**
 * Error Interceptor
 * Interceptor global para manejo de errores HTTP.
 */

import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastController } from '@ionic/angular/standalone';

import { environment } from '../../../environments/environment';

export const errorInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const toastController = inject(ToastController);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // No mostrar toast para errores 401 (se manejan en auth interceptor)
      if (error.status === 401) {
        return throwError(() => error);
      }

      let message = 'Ha ocurrido un error inesperado.';

      if (error.status === 0) {
        message = 'Error de conexión. Verifica tu internet.';
      } else if (error.status === 403) {
        message = error.error?.detail || 'No tienes permisos para esta acción.';
      } else if (error.status === 404) {
        message = error.error?.detail || 'Recurso no encontrado.';
      } else if (error.status === 422 || error.status === 400) {
        message = error.error?.detail || 'Datos inválidos.';
      } else if (error.status >= 500) {
        message = 'Error del servidor. Intenta más tarde.';
      }

      // Mostrar toast con error
      showErrorToast(toastController, message);

      // Log en modo desarrollo
      if (environment.enableDebugMode) {
        console.error('HTTP Error:', {
          url: request.url,
          status: error.status,
          error: error.error,
        });
      }

      return throwError(() => error);
    })
  );
};

async function showErrorToast(toastController: ToastController, message: string): Promise<void> {
  const toast = await toastController.create({
    message,
    duration: 3000,
    position: 'bottom',
    color: 'danger',
    buttons: [
      {
        icon: 'close',
        role: 'cancel',
      },
    ],
  });
  
  await toast.present();
}
