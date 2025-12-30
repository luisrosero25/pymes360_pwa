/**
 * Configuración del entorno de desarrollo.
 * Este archivo contiene las variables de configuración para desarrollo local.
 */

export const environment = {
  production: false,
  
  // API Configuration - Usar proxy local en desarrollo para evitar CORS
  // El proxy redirige /api/* a https://admin.pymes360.site/api/*
  apiPublicUrl: '/api/v1',
  
  // Media Configuration - URL base para archivos estáticos (logos, etc)
  // Esto SÍ debe apuntar directo porque son recursos públicos sin CORS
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
  enableDebugMode: true,
  enableMockData: false,
  
  // Storage Keys
  storagePrefix: 'pymes360_',
};
