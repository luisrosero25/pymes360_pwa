/**
 * Modelos de respuesta API.
 * Define las estructuras de respuesta del backend.
 */

/**
 * Respuesta genérica de la API.
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: 'success' | 'error';
}

/**
 * Respuesta de error de la API.
 */
export interface ApiErrorResponse {
  detail: string;
  code?: string;
  errors?: Record<string, string[]>;
}

/**
 * Respuesta paginada de la API.
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
