import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pymes360.app',
  appName: 'PYMES360',
  webDir: 'www',
  server: {
    // Permitir peticiones CORS en desarrollo
    cleartext: true,
    androidScheme: 'https',
  },
};

export default config;
