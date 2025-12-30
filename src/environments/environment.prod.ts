/**
 * Configuración del entorno de producción.
 */

export const environment = {
  production: true,
  
  // API Configuration - Schema público para verificación de contratos
  apiPublicUrl: 'https://admin.pymes360.site/api/v1',
  
  // Media Configuration - URL base para archivos estáticos (logos, etc)
  mediaBaseUrl: 'https://admin.pymes360.site',
  
  // API Configuration - Base URL dinámica según tenant
  apiBaseUrl: '', // Se configura dinámicamente después de verificar contrato
  apiVersion: 'v1',
  
  // JWT Configuration
  tokenKey: 'pymes360_access_token',
  refreshTokenKey: 'pymes360_refresh_token',
  tenantConfigKey: 'pymes360_tenant_config',
  
  // App Configuration
  appName: 'PYMES360',
  appVersion: '1.0.0',
  
  // Feature Flags
  enableDebugMode: false,
  enableMockData: false,
  
  // Storage Keys
  storagePrefix: 'pymes360_',
};
