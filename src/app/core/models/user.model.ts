/**
 * Modelo de Usuario.
 * Define las estructuras relacionadas con usuarios y autenticación.
 * 
 * Basado en la respuesta de: POST /api/v1/users/auth/login
 */

/**
 * Roles disponibles en el sistema.
 * Corresponde a RoleChoices en el backend
 */
export type UserRole = 
  | 'super_admin' 
  | 'org_admin' 
  | 'manager' 
  | 'employee' 
  | 'viewer'
  | 'user';  // Default cuando no hay membership

/**
 * Información del usuario en respuesta de login.
 * Corresponde a CustomTokenObtainPairSerializer.validate() -> data['user']
 */
export interface LoginUser {
  id: number;
  email: string;
  username: string;
  role: UserRole;
}

/**
 * Información completa del usuario (para profile).
 * Corresponde a UserSerializer
 */
export interface User extends LoginUser {
  full_name: string;
  permissions: string[];
}

/**
 * Información de organización en respuesta de auth.
 * Corresponde a CustomTokenObtainPairSerializer.validate() -> data['organization']
 */
export interface AuthOrganization {
  id: number;
  name: string;
}

/**
 * Respuesta del login.
 * Corresponde a CustomTokenObtainPairSerializer.validate()
 */
export interface LoginResponse {
  refresh: string;
  access: string;
  user: LoginUser;
  organization: AuthOrganization;
}

/**
 * Request de login.
 * El backend espera 'email' como campo de autenticación (User.USERNAME_FIELD = 'email')
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Respuesta de refresh token.
 * Con ROTATE_REFRESH_TOKENS=True retorna ambos tokens
 */
export interface RefreshTokenResponse {
  access: string;
  refresh: string;
}

/**
 * Request de logout.
 */
export interface LogoutRequest {
  refresh: string;
}

/**
 * Payload decodificado del JWT.
 * Claims personalizados agregados en CustomTokenObtainPairSerializer.get_token()
 */
export interface JWTPayload {
  user_id: number;
  exp: number;
  iat: number;
  jti: string;
  token_type: 'access' | 'refresh';
  tenant_schema?: string;
  organization_id?: number;
  role?: UserRole;
}

/**
 * Estado de autenticación local.
 */
export interface AuthState {
  isAuthenticated: boolean;
  user: LoginUser | null;
  organization: AuthOrganization | null;
  accessToken: string | null;
  refreshToken: string | null;
}
