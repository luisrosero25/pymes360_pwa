/**
 * Modelos para el módulo de Agenda/Citas
 * Corresponden a los modelos de apps/schedule en el backend Django
 */

// Estados de citas
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Realizada',
  CANCELLED: 'Cancelada',
  NO_SHOW: 'No se presentó',
};

export const APPOINTMENT_STATUS_COLORS: Record<AppointmentStatus, string> = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  COMPLETED: 'primary',
  CANCELLED: 'danger',
  NO_SHOW: 'medium',
};

// Tipos de bloqueo
export type AppointmentBlockType = 'VACATION' | 'SICK_LEAVE' | 'MAINTENANCE' | 'BREAK' | 'OTHER';

export const BLOCK_TYPE_LABELS: Record<AppointmentBlockType, string> = {
  VACATION: 'Vacaciones',
  SICK_LEAVE: 'Incapacidad',
  MAINTENANCE: 'Mantenimiento',
  BREAK: 'Descanso',
  OTHER: 'Otro',
};

// Días de la semana
export const DAY_OF_WEEK_LABELS: string[] = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

/**
 * Respuesta paginada del API
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/**
 * Detalle de servicio embebido
 */
export interface ServiceDetail {
  id: number;
  code: string;
  name: string;
  price: string | null;
  commission_type: string;
  commission_value: string;
}

/**
 * Cita en listado (campos mínimos)
 */
export interface AppointmentListItem {
  id: number;
  code: string;
  employee: number;
  employee_name: string;
  service: number;
  service_name: string;
  customer_name: string;
  customer_phone: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  duration_minutes: number;
  status: AppointmentStatus;
  status_display: string;
  created_at: string;
}

/**
 * Cita con detalle completo
 */
export interface Appointment extends AppointmentListItem {
  service_detail: ServiceDetail;
  customer: number | null;
  customer_email: string;
  end_time: string; // HH:MM:SS
  confirmed_at: string | null;
  confirmed_by: number | null;
  notes: string;
  updated_at: string;
}

/**
 * Datos para crear una cita
 */
export interface AppointmentCreate {
  employee_id: number;
  service_id: number;
  customer_name: string;
  customer_phone?: string;
  customer_email?: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  duration_minutes?: number;
  notes?: string;
}

/**
 * Datos para cancelar una cita
 */
export interface AppointmentCancel {
  reason?: string;
}

/**
 * Datos para reprogramar una cita
 */
export interface AppointmentReschedule {
  new_date: string; // YYYY-MM-DD
  new_time: string; // HH:MM
  reason?: string;
}

/**
 * Slot de tiempo disponible
 */
export interface TimeSlot {
  time: string; // HH:MM
  available: boolean;
}

/**
 * Horario de trabajo del día
 */
export interface WorkHours {
  start: string;
  end: string;
  break_start?: string;
  break_end?: string;
}

/**
 * Respuesta de consulta de disponibilidad
 */
export interface AvailabilityResponse {
  employee_id: number;
  employee_name: string;
  date: string;
  is_available: boolean;
  work_hours: WorkHours | null;
  slots: TimeSlot[];
}

/**
 * Datos para consultar disponibilidad
 */
export interface AvailabilityCheck {
  employee_id: number;
  date: string; // YYYY-MM-DD
  duration_minutes?: number;
  interval_minutes?: number;
}

/**
 * Estadísticas de citas del día
 */
export interface AppointmentStatsToday {
  date: string;
  total_appointments: number;
  confirmed: number;
  pending: number;
  completed: number;
  no_show: number;
  occupancy_rate: number;
}

/**
 * Empleado simplificado para selectores
 */
export interface EmployeeOption {
  id: number;
  name: string;
  username: string;
}

/**
 * Servicio simplificado para selectores
 */
export interface ServiceOption {
  id: number;
  code: string;
  name: string;
  price: string | null;
  duration_minutes?: number;
}

/**
 * Filtros para listado de citas
 */
export interface AppointmentFilters {
  employee?: number;
  status?: AppointmentStatus;
  date_from?: string;
  date_to?: string;
  search?: string;
}
