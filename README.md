# PYMES360 PWA - Aplicación Móvil

Aplicación PWA (Progressive Web App) construida con **Ionic Angular** para el sistema de gestión empresarial PYMES360.

## 🚀 Características

- **Multi-tenant**: Verificación de contrato antes de acceder
- **Autenticación JWT**: Login con tokens de acceso y refresh
- **Tema personalizable**: Colores dinámicos según tenant
- **PWA Ready**: Instalable en dispositivos móviles
- **Angular Standalone Components**: Arquitectura moderna sin módulos

## 📁 Estructura del Proyecto

```
pymes360_pwa/
├── src/
│   ├── app/
│   │   ├── core/                    # Servicios y utilidades centrales
│   │   │   ├── guards/              # Guards de navegación
│   │   │   │   ├── auth.guard.ts    # Protección de rutas autenticadas
│   │   │   │   └── tenant.guard.ts  # Verificación de tenant
│   │   │   ├── interceptors/        # Interceptores HTTP
│   │   │   │   ├── auth.interceptor.ts    # Agrega JWT a requests
│   │   │   │   ├── tenant.interceptor.ts  # Headers de tenant
│   │   │   │   └── error.interceptor.ts   # Manejo global de errores
│   │   │   ├── models/              # Interfaces y tipos
│   │   │   │   ├── api-response.model.ts
│   │   │   │   ├── tenant-config.model.ts
│   │   │   │   └── user.model.ts
│   │   │   └── services/            # Servicios core
│   │   │       ├── api.service.ts       # Cliente HTTP
│   │   │       ├── storage.service.ts   # Almacenamiento local
│   │   │       └── tenant.service.ts    # Gestión de tenant
│   │   │
│   │   ├── features/                # Módulos de funcionalidades
│   │   │   ├── auth/                # Autenticación
│   │   │   │   ├── pages/
│   │   │   │   │   ├── login/       # Página de login
│   │   │   │   │   └── verify-contract/  # Verificación de contrato
│   │   │   │   └── services/
│   │   │   │       └── auth.service.ts
│   │   │   │
│   │   │   ├── dashboard/           # Dashboard principal
│   │   │   │   └── pages/
│   │   │   │       └── dashboard/
│   │   │   │
│   │   │   └── sales/               # Módulo de ventas (placeholder)
│   │   │       └── pages/
│   │   │           └── sales-list/
│   │   │
│   │   ├── app.component.ts         # Componente raíz
│   │   └── app.routes.ts            # Configuración de rutas
│   │
│   ├── assets/                      # Recursos estáticos
│   │   └── images/
│   │       └── logo.svg
│   │
│   ├── environments/                # Configuración por entorno
│   │   ├── environment.ts           # Desarrollo
│   │   └── environment.prod.ts      # Producción
│   │
│   ├── theme/                       # Variables de tema Ionic
│   │   └── variables.scss
│   │
│   └── global.scss                  # Estilos globales
│
├── capacitor.config.ts              # Configuración de Capacitor
├── ionic.config.json                # Configuración de Ionic
└── angular.json                     # Configuración de Angular
```

## 🔧 Instalación

```bash
# Clonar repositorio
cd pymes360_pwa

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
ionic serve
```

## 🌐 API Endpoints Consumidos

### Públicos (sin autenticación)
- `POST /api/v1/contracts/verify` - Verificar contrato por NIT

### Autenticados
- `POST /api/v1/users/auth/login` - Login con email/password
- `POST /api/v1/users/auth/refresh` - Renovar token
- `POST /api/v1/users/auth/logout` - Cerrar sesión
- `GET /api/v1/users/auth/profile` - Perfil del usuario

## 🔐 Flujo de Autenticación

1. **Verificación de Contrato**: El usuario ingresa NIT y número de contrato
2. **Configuración de Tenant**: Se guarda la configuración del tenant (URL, tema, logo)
3. **Login**: Autenticación con email y contraseña en el tenant configurado
4. **Dashboard**: Acceso a las funcionalidades según permisos

## 🎨 Tema

El tema está inspirado en **Sash Bootstrap 5 Admin Template**:

- Color primario: `#6c5ffc` (Morado)
- Colores dinámicos según configuración del tenant
- Gradientes modernos
- Cards con sombras suaves
- Bordes redondeados

## 📱 PWA

La aplicación está configurada como PWA:

- Instalable en dispositivos
- Funcionamiento offline (próximamente)
- Actualizaciones automáticas

## 🧪 Scripts Disponibles

```bash
# Desarrollo
npm start           # Alias de ionic serve
ionic serve         # Servidor de desarrollo

# Build
npm run build       # Build de producción
ionic build         # Build de producción

# Linting
npm run lint        # Análisis de código

# Capacitor (apps nativas)
ionic cap add android   # Agregar proyecto Android
ionic cap add ios       # Agregar proyecto iOS
ionic cap sync          # Sincronizar cambios
ionic cap open android  # Abrir en Android Studio
ionic cap open ios      # Abrir en Xcode
```

## 📋 TODO

- [ ] Implementar service worker para offline
- [ ] Agregar módulo de ventas completo
- [ ] Implementar sincronización offline
- [ ] Agregar notificaciones push
- [ ] Implementar biometría para login

## 🤝 Integración con Backend

Esta PWA se conecta con el backend **pymes360_backend** (Django):

- Autenticación: JWT con SimpleJWT
- Multi-tenancy: django-tenants con schemas PostgreSQL
- API: Django REST Framework

## 📝 Licencia

Propietario - PYMES360
