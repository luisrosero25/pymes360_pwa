/**
 * Servicio para gestión de Agenda/Citas
 * Consume la API de apps/schedule del backend Django
 */

import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import {
  Appointment,
  AppointmentCancel,
  AppointmentCreate,
  AppointmentFilters,
  AppointmentListItem,
  AppointmentReschedule,
  AppointmentStatsToday,
  AvailabilityCheck,
  AvailabilityResponse,
  EmployeeOption,
  PaginatedResponse,
  ServiceOption,
} from '../models/schedule.model';

/**
 * Endpoints de la API de schedule.
 */
const API_ENDPOINTS = {
  // Appointments
  appointments: 'api/v1/schedule/appointments/',
  appointmentDetail: (id: number) => `api/v1/schedule/appointments/${id}/`,
  appointmentCancel: (id: number) => `api/v1/schedule/appointments/${id}/cancel/`,
  appointmentReschedule: (id: number) => `api/v1/schedule/appointments/${id}/reschedule/`,
  appointmentConfirm: (id: number) => `api/v1/schedule/appointments/${id}/confirm/`,
  appointmentComplete: (id: number) => `api/v1/schedule/appointments/${id}/complete/`,
  appointmentNoShow: (id: number) => `api/v1/schedule/appointments/${id}/no-show/`,

  // Availability
  availabilityCheck: 'api/v1/schedule/availability/check/',

  // Users (colaboradores/empleados de la organización)
  employees: 'api/v1/users/users/',

  // Services (products from sales module)
  services: 'api/v1/sales/products/',

  // Stats
  statsToday: 'api/v1/schedule/appointments/stats/today/',
};

@Injectable({
  providedIn: 'root',
})
export class ScheduleService {
  private readonly api = inject(ApiService);

  // ===== CITAS =====

  /**
   * Lista citas con filtros opcionales
   */
  listAppointments(filters?: AppointmentFilters): Observable<AppointmentListItem[]> {
    const params: Record<string, string> = {};

    if (filters) {
      if (filters.employee) {
        params['employee'] = filters.employee.toString();
      }
      if (filters.status) {
        params['status'] = filters.status;
      }
      if (filters.date_from) {
        params['date_from'] = filters.date_from;
      }
      if (filters.date_to) {
        params['date_to'] = filters.date_to;
      }
      if (filters.search) {
        params['search'] = filters.search;
      }
    }

    return this.api
      .get<PaginatedResponse<AppointmentListItem>>(API_ENDPOINTS.appointments, params)
      .pipe(map((response) => response.results));
  }

  /**
   * Obtiene citas de hoy
   */
  listAppointmentsToday(): Observable<AppointmentListItem[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.listAppointments({ date_from: today, date_to: today });
  }

  /**
   * Obtiene detalle de una cita
   */
  getAppointment(id: number): Observable<Appointment> {
    return this.api.get<Appointment>(API_ENDPOINTS.appointmentDetail(id));
  }

  /**
   * Crea una nueva cita
   */
  createAppointment(data: AppointmentCreate): Observable<Appointment> {
    return this.api.post<Appointment>(API_ENDPOINTS.appointments, data);
  }

  /**
   * Cancela una cita
   */
  cancelAppointment(id: number, data?: AppointmentCancel): Observable<Appointment> {
    return this.api.post<Appointment>(API_ENDPOINTS.appointmentCancel(id), data || {});
  }

  /**
   * Reprograma una cita
   */
  rescheduleAppointment(id: number, data: AppointmentReschedule): Observable<Appointment> {
    return this.api.post<Appointment>(API_ENDPOINTS.appointmentReschedule(id), data);
  }

  /**
   * Confirma una cita pendiente
   */
  confirmAppointment(id: number): Observable<Appointment> {
    return this.api.post<Appointment>(API_ENDPOINTS.appointmentConfirm(id), {});
  }

  /**
   * Marca una cita como completada
   */
  completeAppointment(id: number): Observable<Appointment> {
    return this.api.post<Appointment>(API_ENDPOINTS.appointmentComplete(id), {});
  }

  /**
   * Marca una cita como no presentada
   */
  markNoShow(id: number): Observable<Appointment> {
    return this.api.post<Appointment>(API_ENDPOINTS.appointmentNoShow(id), {});
  }

  // ===== DISPONIBILIDAD =====

  /**
   * Consulta disponibilidad de un empleado en una fecha
   */
  checkAvailability(data: AvailabilityCheck): Observable<AvailabilityResponse> {
    return this.api.post<AvailabilityResponse>(API_ENDPOINTS.availabilityCheck, data);
  }

  // ===== DATOS AUXILIARES =====

  /**
   * Obtiene lista de empleados para selectores
   * Usa el endpoint de organizations para obtener usuarios de la organización
   */
  listEmployees(): Observable<EmployeeOption[]> {
    return this.api.get<EmployeeOption[]>(API_ENDPOINTS.employees);
  }

  /**
   * Obtiene lista de servicios disponibles
   * Usa el endpoint de sales/products
   */
  listServices(): Observable<ServiceOption[]> {
    return this.api
      .get<PaginatedResponse<ServiceOption>>(API_ENDPOINTS.services)
      .pipe(map((response) => response.results));
  }

  // ===== ESTADÍSTICAS =====

  /**
   * Obtiene estadísticas de citas de hoy
   */
  getStatsToday(): Observable<AppointmentStatsToday> {
    return this.api.get<AppointmentStatsToday>(API_ENDPOINTS.statsToday);
  }

  // ===== UTILIDADES =====

  /**
   * Formatea hora de HH:MM:SS a HH:MM
   */
  formatTime(time: string): string {
    if (!time) return '';
    return time.slice(0, 5);
  }

  /**
   * Formatea fecha para mostrar
   */
  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('es-CO', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }

  /**
   * Obtiene fecha de hoy en formato YYYY-MM-DD
   */
  getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  /**
   * Calcula hora de fin basada en inicio y duración
   */
  calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  }
}
