/**
 * Tenant Service
 * Servicio para gestión de la configuración del tenant multi-tenant.
 * Maneja verificación de contrato y almacenamiento de configuración.
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { StorageService } from './storage.service';
import { environment } from '../../../environments/environment';
import { 
  TenantConfig, 
  VerifyContractRequest, 
  ContractVerificationError 
} from '../models/tenant-config.model';

const TENANT_CONFIG_KEY = 'tenant_config';

/**
 * Resultado de verificación de contrato.
 */
export interface VerifyContractResult {
  success: boolean;
  config?: TenantConfig;
  error?: ContractVerificationError;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TenantService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  // Signals para estado reactivo
  private readonly _config = signal<TenantConfig | null>(null);
  private readonly _isLoading = signal<boolean>(false);
  private readonly _isConfigured = signal<boolean>(false);

  // Computed values públicos
  readonly config = this._config.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly isConfigured = this._isConfigured.asReadonly();

  readonly apiBaseUrl = computed(() => {
    const cfg = this._config();
    // En desarrollo, siempre usar proxy local con ruta relativa
    // En producción, usar la URL del tenant desde api_config
    if (!environment.production && cfg?.api_config?.base_url) {
      // Retornar vacío para que se use ruta relativa /api/v1
      return '';
    }
    return cfg?.api_config?.base_url || environment.apiPublicUrl;
  });

  readonly organizationName = computed(() => {
    return this._config()?.organization?.name || '';
  });

  readonly organizationLogo = computed(() => {
    const logoPath = this._config()?.organization?.logo;
    if (!logoPath) {
      return null;
    }
    // Construir URL completa usando mediaBaseUrl del environment
    // El logo viene como ruta relativa: /media/organizations/logos/LOGOArte.png
    return `${environment.mediaBaseUrl}${logoPath}`;
  });

  readonly theme = computed(() => {
    return this._config()?.organization?.theme || null;
  });

  /**
   * Inicializa el servicio cargando configuración guardada.
   */
  async initialize(): Promise<boolean> {
    this._isLoading.set(true);
    
    try {
      const savedConfig = await this.storage.get<TenantConfig>(TENANT_CONFIG_KEY);
      
      if (savedConfig && this.isContractValid(savedConfig)) {
        this._config.set(savedConfig);
        this._isConfigured.set(true);
        this.applyTheme(savedConfig.organization.theme);
        return true;
      }

      // Si hay config pero el contrato expiró, limpiar
      if (savedConfig) {
        await this.clearConfig();
      }
      
      return false;
    } catch (error) {
      console.error('Error al inicializar tenant:', error);
      return false;
    } finally {
      this._isLoading.set(false);
    }
  }

  /**
   * Verifica un contrato con NIT y número de contrato.
   */
  async verifyContract(request: VerifyContractRequest): Promise<VerifyContractResult> {
    this._isLoading.set(true);

    try {
      const url = `${environment.apiPublicUrl}/contracts/verify`;
      
      const response = await firstValueFrom(
        this.http.post<TenantConfig>(url, request)
      );

      // Agregar timestamp de verificación
      const configWithTimestamp: TenantConfig = {
        ...response,
        verified_at: new Date().toISOString(),
      };

      // Guardar configuración
      await this.storage.set(TENANT_CONFIG_KEY, configWithTimestamp);
      this._config.set(configWithTimestamp);
      this._isConfigured.set(true);

      // Aplicar tema
      this.applyTheme(configWithTimestamp.organization.theme);

      return {
        success: true,
        config: configWithTimestamp,
      };
    } catch (error) {
      const httpError = error as HttpErrorResponse;
      
      let errorCode: ContractVerificationError = 'NETWORK_ERROR';
      let message = 'Error de conexión. Verifica tu internet.';

      if (httpError.status === 404) {
        errorCode = 'ORGANIZATION_NOT_FOUND';
        message = 'No se encontró una organización con ese NIT.';
      } else if (httpError.status === 403) {
        // Intentar extraer el código de error del backend
        const detail = httpError.error?.detail || '';
        
        if (detail.includes('expirado')) {
          errorCode = 'CONTRACT_EXPIRED';
          message = 'El contrato ha expirado. Contacta con soporte.';
        } else if (detail.includes('suspendido')) {
          errorCode = 'CONTRACT_SUSPENDED';
          message = 'El contrato está suspendido. Contacta con soporte.';
        } else {
          errorCode = 'CONTRACT_INACTIVE';
          message = 'El contrato no está activo.';
        }
      }

      return {
        success: false,
        error: errorCode,
        message,
      };
    } finally {
      this._isLoading.set(false);
    }
  }

  /**
   * Limpia la configuración del tenant.
   */
  async clearConfig(): Promise<void> {
    await this.storage.remove(TENANT_CONFIG_KEY);
    this._config.set(null);
    this._isConfigured.set(false);
    this.resetTheme();
  }

  /**
   * Verifica si el contrato en la config guardada es válido.
   */
  private isContractValid(config: TenantConfig): boolean {
    if (config.contract.status !== 'active') {
      return false;
    }

    const expiresAt = new Date(config.contract.expires_at);
    return expiresAt > new Date();
  }

  /**
   * Aplica el tema del tenant a la aplicación.
   * Los colores disponibles según OrganizationInfoSerializer:
   * - primary_color: Color principal de la marca
   * - menu_color: Color del sidebar/menú
   * - header_color: Color del header
   */
  private applyTheme(theme: TenantConfig['organization']['theme']): void {
    const root = document.documentElement;
    
    if (theme.primary_color) {
      root.style.setProperty('--ion-color-primary', theme.primary_color);
      // Generar variantes del color primario
      this.generateColorVariants(theme.primary_color);
    }

    if (theme.header_color) {
      root.style.setProperty('--ion-toolbar-background', theme.header_color);
    }

    // Guardar preferencia de tema en clase del body
    document.body.classList.remove('menu-light', 'menu-dark');
    document.body.classList.add(`menu-${theme.menu_color}`);
  }

  /**
   * Genera variantes del color primario para Ionic.
   */
  private generateColorVariants(hexColor: string): void {
    const root = document.documentElement;
    
    // Convertir hex a RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);

    root.style.setProperty('--ion-color-primary-rgb', `${r}, ${g}, ${b}`);
    root.style.setProperty('--ion-color-primary-shade', this.shadeColor(hexColor, -10));
    root.style.setProperty('--ion-color-primary-tint', this.shadeColor(hexColor, 10));
  }

  /**
   * Oscurece o aclara un color hex.
   */
  private shadeColor(color: string, percent: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    
    return '#' + (
      0x1000000 +
      (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1);
  }

  /**
   * Resetea el tema a valores por defecto.
   */
  private resetTheme(): void {
    const root = document.documentElement;
    root.style.removeProperty('--ion-color-primary');
    root.style.removeProperty('--ion-color-primary-rgb');
    root.style.removeProperty('--ion-color-primary-shade');
    root.style.removeProperty('--ion-color-primary-tint');
    root.style.removeProperty('--ion-toolbar-background');
    document.body.classList.remove('menu-light', 'menu-dark');
  }
}
