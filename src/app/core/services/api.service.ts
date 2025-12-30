/**
 * API Service
 * Servicio centralizado para comunicación HTTP con el backend.
 * Maneja configuración dinámica de URL según tenant.
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TenantService } from './tenant.service';
import { environment } from '../../../environments/environment';

/**
 * Opciones para peticiones HTTP.
 */
export interface RequestOptions {
  headers?: HttpHeaders | { [header: string]: string | string[] };
  params?: HttpParams | { [param: string]: string | string[] };
  usePublicApi?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly tenantService = inject(TenantService);

  /**
   * Construye la URL base según contexto.
   */
  private getBaseUrl(usePublicApi: boolean = false): string {
    if (usePublicApi) {
      return environment.apiPublicUrl;
    }
    return this.tenantService.apiBaseUrl();
  }

  /**
   * Construye la URL completa.
   */
  private buildUrl(endpoint: string, usePublicApi: boolean = false): string {
    const baseUrl = this.getBaseUrl(usePublicApi);
    // Asegurar que el endpoint no tenga slash inicial duplicado
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    return `${baseUrl}/${cleanEndpoint}`;
  }

  /**
   * GET request.
   */
  get<T>(endpoint: string, options: RequestOptions = {}): Observable<T> {
    const url = this.buildUrl(endpoint, options.usePublicApi);
    return this.http.get<T>(url, {
      headers: options.headers,
      params: options.params,
    });
  }

  /**
   * POST request.
   */
  post<T>(endpoint: string, body: unknown, options: RequestOptions = {}): Observable<T> {
    const url = this.buildUrl(endpoint, options.usePublicApi);
    return this.http.post<T>(url, body, {
      headers: options.headers,
      params: options.params,
    });
  }

  /**
   * PUT request.
   */
  put<T>(endpoint: string, body: unknown, options: RequestOptions = {}): Observable<T> {
    const url = this.buildUrl(endpoint, options.usePublicApi);
    return this.http.put<T>(url, body, {
      headers: options.headers,
      params: options.params,
    });
  }

  /**
   * PATCH request.
   */
  patch<T>(endpoint: string, body: unknown, options: RequestOptions = {}): Observable<T> {
    const url = this.buildUrl(endpoint, options.usePublicApi);
    return this.http.patch<T>(url, body, {
      headers: options.headers,
      params: options.params,
    });
  }

  /**
   * DELETE request.
   */
  delete<T>(endpoint: string, options: RequestOptions = {}): Observable<T> {
    const url = this.buildUrl(endpoint, options.usePublicApi);
    return this.http.delete<T>(url, {
      headers: options.headers,
      params: options.params,
    });
  }
}
