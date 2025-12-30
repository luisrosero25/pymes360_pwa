/**
 * Modelo de configuración del tenant.
 * Estructura que se recibe al verificar el contrato.
 * 
 * Basado en la respuesta de: POST /api/v1/contracts/verify
 */

/**
 * Tema del tenant.
 * Corresponde a OrganizationInfoSerializer.get_theme()
 */
export interface TenantTheme {
  primary_color: string;
  menu_color: string;
  header_color: string;
}

/**
 * Información de la organización (tenant).
 * Corresponde a OrganizationInfoSerializer
 */
export interface TenantOrganization {
  id: number;
  name: string;
  nit: string;
  domain: string | null;
  logo: string | null;
  theme: TenantTheme;
}

/**
 * Información del contrato.
 * Corresponde a ContractInfoSerializer
 */
export interface TenantContract {
  number: string;
  status: 'active' | 'expired' | 'suspended' | 'cancelled';
  expires_at: string;
}

/**
 * Configuración de la API del tenant.
 * Corresponde a APIConfigSerializer
 */
export interface TenantApiConfig {
  base_url: string | null;
  version: string;
}

/**
 * Respuesta del endpoint /api/v1/contracts/verify
 */
export interface VerifyContractResponse {
  organization: TenantOrganization;
  contract: TenantContract;
  api_config: TenantApiConfig;
}

/**
 * Configuración completa del tenant.
 * Estructura que se guarda localmente después de verificar contrato.
 */
export interface TenantConfig extends VerifyContractResponse {
  verified_at: string;
}

/**
 * Request para verificar contrato.
 * Corresponde a ContractVerifyRequestSerializer
 */
export interface VerifyContractRequest {
  nit: string;
  contract_number: string;
}

/**
 * Posibles errores de verificación de contrato.
 */
export type ContractVerificationError = 
  | 'ORGANIZATION_NOT_FOUND'
  | 'CONTRACT_NOT_FOUND'
  | 'CONTRACT_EXPIRED'
  | 'CONTRACT_SUSPENDED'
  | 'CONTRACT_INACTIVE'
  | 'NETWORK_ERROR';
