/**
 * Appointments List Page
 * Lista de citas con filtros por fecha, empleado y estado
 */

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonMenuButton,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonFab,
  IonFabButton,
  IonSkeletonText,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  calendarOutline,
  timeOutline,
  personOutline,
  searchOutline,
  filterOutline,
  chevronForwardOutline,
  chevronBackOutline,
  menuOutline,
} from 'ionicons/icons';
import { ScheduleService } from '../../services/schedule.service';
import {
  AppointmentListItem,
  AppointmentStatus,
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_LABELS,
} from '../../models/schedule.model';

@Component({
  selector: 'app-appointments-list',
  templateUrl: './appointments-list.page.html',
  styleUrls: ['./appointments-list.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonMenuButton,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonFab,
    IonFabButton,
    IonSkeletonText,
  ],
})
export class AppointmentsListPage implements OnInit {
  private readonly scheduleService = inject(ScheduleService);
  private readonly router = inject(Router);

  // Estado
  appointments = signal<AppointmentListItem[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Filtros
  searchQuery = signal('');
  selectedDate = signal<string>(this.scheduleService.getTodayDate());
  selectedStatus = signal<AppointmentStatus | 'ALL'>('ALL');

  // Computed
  filteredAppointments = computed(() => {
    let result = this.appointments();
    const search = this.searchQuery().toLowerCase();
    const status = this.selectedStatus();

    if (search) {
      result = result.filter(
        (a) =>
          a.customer_name.toLowerCase().includes(search) ||
          a.code.toLowerCase().includes(search) ||
          a.employee_name.toLowerCase().includes(search)
      );
    }

    if (status !== 'ALL') {
      result = result.filter((a) => a.status === status);
    }

    return result;
  });

  // Estadísticas rápidas
  stats = computed(() => {
    const all = this.appointments();
    return {
      total: all.length,
      pending: all.filter((a) => a.status === 'PENDING').length,
      confirmed: all.filter((a) => a.status === 'CONFIRMED').length,
      completed: all.filter((a) => a.status === 'COMPLETED').length,
    };
  });

  constructor() {
    addIcons({
      addOutline,
      calendarOutline,
      timeOutline,
      personOutline,
      searchOutline,
      filterOutline,
      chevronForwardOutline,
      chevronBackOutline,
      menuOutline,
    });
  }

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(event?: RefresherCustomEvent): void {
    this.isLoading.set(true);
    this.error.set(null);

    const date = this.selectedDate();

    this.scheduleService.listAppointments({ date_from: date, date_to: date }).subscribe({
      next: (data) => {
        this.appointments.set(data);
        this.isLoading.set(false);
        event?.target.complete();
      },
      error: (err) => {
        console.error('Error loading appointments:', err);
        this.error.set('Error al cargar las citas');
        this.isLoading.set(false);
        event?.target.complete();
      },
    });
  }

  onDateChange(event: CustomEvent): void {
    this.selectedDate.set(event.detail.value);
    this.loadAppointments();
  }

  onStatusChange(event: CustomEvent): void {
    this.selectedStatus.set(event.detail.value);
  }

  onSearchChange(event: CustomEvent): void {
    this.searchQuery.set(event.detail.value || '');
  }

  goToDetail(appointment: AppointmentListItem): void {
    this.router.navigate(['/schedule/appointments', appointment.id]);
  }

  goToCreate(): void {
    this.router.navigate(['/schedule/appointments/new']);
  }

  getStatusColor(status: AppointmentStatus): string {
    return APPOINTMENT_STATUS_COLORS[status] || 'medium';
  }

  getStatusLabel(status: AppointmentStatus): string {
    return APPOINTMENT_STATUS_LABELS[status] || status;
  }

  formatTime(time: string): string {
    return this.scheduleService.formatTime(time);
  }

  formatDate(date: string): string {
    return this.scheduleService.formatDate(date);
  }

  // Navegación por fecha
  goToPreviousDay(): void {
    const current = new Date(this.selectedDate());
    current.setDate(current.getDate() - 1);
    this.selectedDate.set(current.toISOString().split('T')[0]);
    this.loadAppointments();
  }

  goToNextDay(): void {
    const current = new Date(this.selectedDate());
    current.setDate(current.getDate() + 1);
    this.selectedDate.set(current.toISOString().split('T')[0]);
    this.loadAppointments();
  }

  goToToday(): void {
    this.selectedDate.set(this.scheduleService.getTodayDate());
    this.loadAppointments();
  }

  isToday(): boolean {
    return this.selectedDate() === this.scheduleService.getTodayDate();
  }
}
