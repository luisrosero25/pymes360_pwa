/**
 * Appointment Detail Page
 * Muestra detalle completo de una cita con acciones disponibles
 */

import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonSkeletonText,
  AlertController,
  ToastController,
  ActionSheetController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  timeOutline,
  personOutline,
  callOutline,
  mailOutline,
  documentTextOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  alertCircleOutline,
  ellipsisVerticalOutline,
  createOutline,
  trashOutline,
  checkmarkOutline,
  pricetagOutline,
} from 'ionicons/icons';
import { ScheduleService } from '../../services/schedule.service';
import {
  Appointment,
  AppointmentStatus,
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_LABELS,
} from '../../models/schedule.model';

@Component({
  selector: 'app-appointment-detail',
  templateUrl: './appointment-detail.page.html',
  styleUrls: ['./appointment-detail.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonBadge,
    IonSkeletonText,
  ],
})
export class AppointmentDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly scheduleService = inject(ScheduleService);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);
  private readonly actionSheetController = inject(ActionSheetController);

  // Estado
  appointment = signal<Appointment | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);
  isProcessing = signal(false);

  constructor() {
    addIcons({
      calendarOutline,
      timeOutline,
      personOutline,
      callOutline,
      mailOutline,
      documentTextOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      alertCircleOutline,
      ellipsisVerticalOutline,
      createOutline,
      trashOutline,
      checkmarkOutline,
      pricetagOutline,
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadAppointment(+id);
    }
  }

  loadAppointment(id: number): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.scheduleService.getAppointment(id).subscribe({
      next: (data) => {
        this.appointment.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading appointment:', err);
        this.error.set('Error al cargar la cita');
        this.isLoading.set(false);
      },
    });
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
    if (!date) return '';
    const d = new Date(date + 'T00:00:00');
    return d.toLocaleDateString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  formatCurrency(value: string | null): string {
    if (!value) return '$ 0';
    const num = parseFloat(value);
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(num);
  }

  // Acciones
  async showActions(): Promise<void> {
    const appointment = this.appointment();
    if (!appointment) return;

    const buttons: any[] = [];

    // Acciones según estado
    if (appointment.status === 'PENDING') {
      buttons.push({
        text: 'Confirmar cita',
        icon: 'checkmark-circle-outline',
        handler: () => this.confirmAppointment(),
      });
    }

    if (appointment.status === 'CONFIRMED') {
      buttons.push({
        text: 'Marcar como realizada',
        icon: 'checkmark-outline',
        handler: () => this.completeAppointment(),
      });
      buttons.push({
        text: 'Marcar como no presentada',
        icon: 'alert-circle-outline',
        handler: () => this.markNoShow(),
      });
    }

    if (['PENDING', 'CONFIRMED'].includes(appointment.status)) {
      buttons.push({
        text: 'Reprogramar',
        icon: 'create-outline',
        handler: () => this.rescheduleAppointment(),
      });
      buttons.push({
        text: 'Cancelar cita',
        icon: 'close-circle-outline',
        role: 'destructive',
        handler: () => this.cancelAppointment(),
      });
    }

    buttons.push({
      text: 'Cerrar',
      role: 'cancel',
    });

    const actionSheet = await this.actionSheetController.create({
      header: 'Acciones',
      buttons,
    });

    await actionSheet.present();
  }

  async confirmAppointment(): Promise<void> {
    const appointment = this.appointment();
    if (!appointment) return;

    const alert = await this.alertController.create({
      header: 'Confirmar cita',
      message: '¿Confirmar esta cita?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: async () => {
            this.isProcessing.set(true);
            this.scheduleService.confirmAppointment(appointment.id).subscribe({
              next: (updated) => {
                this.appointment.set(updated);
                this.isProcessing.set(false);
                this.showToast('Cita confirmada', 'success');
              },
              error: (err) => {
                console.error('Error:', err);
                this.isProcessing.set(false);
                this.showToast('Error al confirmar', 'danger');
              },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  async completeAppointment(): Promise<void> {
    const appointment = this.appointment();
    if (!appointment) return;

    const alert = await this.alertController.create({
      header: 'Completar cita',
      message: '¿Marcar esta cita como realizada?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Completar',
          handler: async () => {
            this.isProcessing.set(true);
            this.scheduleService.completeAppointment(appointment.id).subscribe({
              next: (updated) => {
                this.appointment.set(updated);
                this.isProcessing.set(false);
                this.showToast('Cita completada', 'success');
              },
              error: (err) => {
                console.error('Error:', err);
                this.isProcessing.set(false);
                this.showToast('Error al completar', 'danger');
              },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  async markNoShow(): Promise<void> {
    const appointment = this.appointment();
    if (!appointment) return;

    const alert = await this.alertController.create({
      header: 'No se presentó',
      message: '¿Marcar que el cliente no se presentó?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: async () => {
            this.isProcessing.set(true);
            this.scheduleService.markNoShow(appointment.id).subscribe({
              next: (updated) => {
                this.appointment.set(updated);
                this.isProcessing.set(false);
                this.showToast('Cita marcada como no presentada', 'warning');
              },
              error: (err) => {
                console.error('Error:', err);
                this.isProcessing.set(false);
                this.showToast('Error al actualizar', 'danger');
              },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  async cancelAppointment(): Promise<void> {
    const appointment = this.appointment();
    if (!appointment) return;

    const alert = await this.alertController.create({
      header: 'Cancelar cita',
      message: '¿Estás seguro de cancelar esta cita?',
      inputs: [
        {
          name: 'reason',
          type: 'textarea',
          placeholder: 'Razón de cancelación (opcional)',
        },
      ],
      buttons: [
        { text: 'Volver', role: 'cancel' },
        {
          text: 'Cancelar cita',
          cssClass: 'danger',
          handler: async (data) => {
            this.isProcessing.set(true);
            this.scheduleService
              .cancelAppointment(appointment.id, { reason: data.reason })
              .subscribe({
                next: (updated) => {
                  this.appointment.set(updated);
                  this.isProcessing.set(false);
                  this.showToast('Cita cancelada', 'warning');
                },
                error: (err) => {
                  console.error('Error:', err);
                  this.isProcessing.set(false);
                  this.showToast('Error al cancelar', 'danger');
                },
              });
          },
        },
      ],
    });

    await alert.present();
  }

  async rescheduleAppointment(): Promise<void> {
    const appointment = this.appointment();
    if (!appointment) return;

    const alert = await this.alertController.create({
      header: 'Reprogramar cita',
      inputs: [
        {
          name: 'new_date',
          type: 'date',
          placeholder: 'Nueva fecha',
          value: appointment.appointment_date,
          min: new Date().toISOString().split('T')[0],
        },
        {
          name: 'new_time',
          type: 'time',
          placeholder: 'Nueva hora',
          value: this.formatTime(appointment.start_time),
        },
        {
          name: 'reason',
          type: 'textarea',
          placeholder: 'Razón del cambio (opcional)',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Reprogramar',
          handler: async (data) => {
            if (!data.new_date || !data.new_time) {
              this.showToast('Fecha y hora son requeridas', 'warning');
              return false;
            }

            this.isProcessing.set(true);
            this.scheduleService
              .rescheduleAppointment(appointment.id, {
                new_date: data.new_date,
                new_time: data.new_time,
                reason: data.reason,
              })
              .subscribe({
                next: (updated) => {
                  this.appointment.set(updated);
                  this.isProcessing.set(false);
                  this.showToast('Cita reprogramada', 'success');
                },
                error: (err) => {
                  console.error('Error:', err);
                  this.isProcessing.set(false);
                  this.showToast(err.error?.new_date?.[0] || 'Error al reprogramar', 'danger');
                },
              });
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  // Contacto
  callCustomer(): void {
    const phone = this.appointment()?.customer_phone;
    if (phone) {
      window.open(`tel:${phone}`, '_system');
    }
  }

  emailCustomer(): void {
    const email = this.appointment()?.customer_email;
    if (email) {
      window.open(`mailto:${email}`, '_system');
    }
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}
