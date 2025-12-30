/**
 * Auth Service
 * Servicio de autenticación con JWT.
 * Maneja login, logout, refresh token y estado de sesión.
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, firstValueFrom, throwError, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

import { StorageService } from '../../../core/services/storage.service';
import { TenantService } from '../../../core/services/tenant.service';
import { environment } from '../../../../environments/environment';
import {
  User,
  LoginUser,
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  AuthOrganization,
  JWTPayload,
} from '../../../core/models/user.model';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'current_user';
const ORGANIZATION_KEY = 'current_organization';

/**
 * Resultado del login.
 */
export interface LoginResult {
  success: boolean;
  message?: string;
  user?: LoginUser;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly tenantService = inject(TenantService);
  private readonly router = inject(Router);

  // Estado reactivo con signals
  private readonly _user = signal<LoginUser | null>(null);
  private readonly _organization = signal<AuthOrganization | null>(null);
  private readonly _accessToken = signal<string | null>(null);
  private readonly _refreshToken = signal<string | null>(null);
  private readonly _isLoading = signal<boolean>(false);
  private readonly _initialized = signal<boolean>(false);

  // Computed values públicos
  readonly user = this._user.asReadonly();
  readonly organization = this._organization.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  readonly isAuthenticated = computed(() => {
    const token = this._accessToken();
    return token !== null && !this.isTokenExpired(token);
  });

  readonly userRole = computed(() => {
    return this._user()?.role || null;
  });

  readonly userName = computed(() => {
    return this._user()?.username || '';
  });

  readonly userEmail = computed(() => {
    return this._user()?.email || '';
  });

  /**
   * Inicializa el servicio cargando tokens guardados.
   */
  async initialize(): Promise<void> {
    if (this._initialized()) {
      return;
    }

    try {
      const [accessToken, refreshToken, user, organization] = await Promise.all([
        this.storage.get<string>(ACCESS_TOKEN_KEY),
        this.storage.get<string>(REFRESH_TOKEN_KEY),
        this.storage.get<LoginUser>(USER_KEY),
        this.storage.get<AuthOrganization>(ORGANIZATION_KEY),
      ]);

      if (accessToken && !this.isTokenExpired(accessToken)) {
        this._accessToken.set(accessToken);
        this._refreshToken.set(refreshToken);
        this._user.set(user);
        this._organization.set(organization);
      } else if (refreshToken && !this.isTokenExpired(refreshToken)) {
        // Token de acceso expirado pero refresh válido
        await this.performRefreshToken();
      } else {
        // Ambos tokens expirados, limpiar
        await this.clearSession();
      }
    } catch (error) {
      console.error('Error al inicializar auth:', error);
      await this.clearSession();
    } finally {
      this._initialized.set(true);
    }
  }

  /**
   * Realiza login con email y contraseña.
   */
  async login(credentials: LoginRequest): Promise<LoginResult> {
    this._isLoading.set(true);

    try {
      const apiBaseUrl = this.tenantService.apiBaseUrl();
      const url = `${apiBaseUrl}/api/v1/users/auth/login`;

      const response = await firstValueFrom(
        this.http.post<LoginResponse>(url, credentials)
      );

      // Guardar tokens y datos
      await this.saveSession(response);

      return {
        success: true,
        user: response.user,
      };
    } catch (error) {
      const httpError = error as HttpErrorResponse;
      
      let message = 'Error al iniciar sesión.';
      
      if (httpError.status === 401) {
        message = 'Credenciales inválidas. Verifica tu email y contraseña.';
      } else if (httpError.status === 403) {
        message = httpError.error?.detail || 'No tienes acceso a esta organización.';
      } else if (httpError.status === 0) {
        message = 'Error de conexión. Verifica tu internet.';
      }

      return {
        success: false,
        message,
      };
    } finally {
      this._isLoading.set(false);
    }
  }

  /**
   * Cierra la sesión del usuario.
   */
  async logout(): Promise<void> {
    this._isLoading.set(true);

    try {
      const refreshToken = this._refreshToken();
      
      if (refreshToken) {
        const apiBaseUrl = this.tenantService.apiBaseUrl();
        const url = `${apiBaseUrl}/api/v1/users/auth/logout`;

        // Intentar invalidar token en el servidor
        await firstValueFrom(
          this.http.post(url, { refresh: refreshToken }).pipe(
            catchError(() => of(null)) // Ignorar errores en logout
          )
        );
      }
    } finally {
      await this.clearSession();
      this._isLoading.set(false);
      this.router.navigate(['/auth/login']);
    }
  }

  /**
   * Refresca el token de acceso.
   */
  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = this._refreshToken();
    
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    const apiBaseUrl = this.tenantService.apiBaseUrl();
    const url = `${apiBaseUrl}/api/v1/users/auth/refresh`;

    return this.http.post<RefreshTokenResponse>(url, { refresh: refreshToken }).pipe(
      tap(async (response) => {
        this._accessToken.set(response.access);
        await this.storage.set(ACCESS_TOKEN_KEY, response.access);

        if (response.refresh) {
          this._refreshToken.set(response.refresh);
          await this.storage.set(REFRESH_TOKEN_KEY, response.refresh);
        }
      }),
      catchError((error) => {
        this.clearSession();
        return throwError(() => error);
      })
    );
  }

  /**
   * Verifica si el usuario tiene un rol específico.
   */
  hasRole(role: string): boolean {
    return this.userRole() === role;
  }

  /**
   * Verifica si el usuario tiene alguno de los roles.
   */
  hasAnyRole(roles: string[]): boolean {
    const currentRole = this.userRole();
    return currentRole !== null && roles.includes(currentRole);
  }

  /**
   * Guarda la sesión después del login.
   */
  private async saveSession(response: LoginResponse): Promise<void> {
    this._accessToken.set(response.access);
    this._refreshToken.set(response.refresh);
    this._user.set(response.user);
    this._organization.set(response.organization);

    await Promise.all([
      this.storage.set(ACCESS_TOKEN_KEY, response.access),
      this.storage.set(REFRESH_TOKEN_KEY, response.refresh),
      this.storage.set(USER_KEY, response.user),
      this.storage.set(ORGANIZATION_KEY, response.organization),
    ]);
  }

  /**
   * Limpia la sesión local.
   */
  private async clearSession(): Promise<void> {
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._user.set(null);
    this._organization.set(null);

    await Promise.all([
      this.storage.remove(ACCESS_TOKEN_KEY),
      this.storage.remove(REFRESH_TOKEN_KEY),
      this.storage.remove(USER_KEY),
      this.storage.remove(ORGANIZATION_KEY),
    ]);
  }

  /**
   * Realiza refresh token de forma asíncrona.
   */
  private async performRefreshToken(): Promise<void> {
    try {
      await firstValueFrom(this.refreshToken());
    } catch {
      await this.clearSession();
    }
  }

  /**
   * Verifica si un token JWT está expirado.
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = this.decodeToken(token);
      
      if (!payload?.exp) {
        return true;
      }

      // Agregar margen de 60 segundos
      const expirationDate = payload.exp * 1000;
      return Date.now() >= expirationDate - 60000;
    } catch {
      return true;
    }
  }

  /**
   * Decodifica un token JWT.
   */
  private decodeToken(token: string): JWTPayload | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  }
}
