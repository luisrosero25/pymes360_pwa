/**
 * Appointment Create Page
 * Formulario para crear nuevas citas con selección de empleado, servicio, fecha y hora
 */

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonSpinner,
  IonChip,
  IonDatetime,
  IonModal,
  IonDatetimeButton,
  IonSearchbar,
  IonNote,
  IonBadge,
  IonList,
  ToastController,
  LoadingController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personOutline,
  callOutline,
  mailOutline,
  calendarOutline,
  timeOutline,
  documentTextOutline,
  checkmarkOutline,
  pricetagOutline,
  peopleOutline,
  refreshOutline,
  search,
  close,
} from 'ionicons/icons';
import { ScheduleService } from '../../services/schedule.service';
import { SalesService } from '../../../sales/services/sales.service';
import { Customer } from '../../../sales/models';
import {
  AppointmentCreate,
  EmployeeOption,
  ServiceOption,
  TimeSlot,
  AvailabilityResponse,
} from '../../models/schedule.model';

@Component({
  selector: 'app-appointment-create',
  templateUrl: './appointment-create.page.html',
  styleUrls: ['./appointment-create.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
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
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonSpinner,
    IonChip,
    IonDatetime,
    IonModal,
    IonDatetimeButton,
    IonSearchbar,
    IonNote,
    IonBadge,
    IonList,
  ],
})
export class AppointmentCreatePage implements OnInit {
  private readonly scheduleService = inject(ScheduleService);
  private readonly salesService = inject(SalesService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);
  private readonly loadingController = inject(LoadingController);

  // Datos auxiliares
  employees = signal<EmployeeOption[]>([]);
  services = signal<ServiceOption[]>([]);
  availability = signal<AvailabilityResponse | null>(null);
  readonly customers = this.salesService.customers;

  // Estado de carga
  isLoadingEmployees = signal(true);
  isLoadingServices = signal(true);
  isLoadingSlots = signal(false);
  isSubmitting = signal(false);

  // Formulario
  selectedEmployee = signal<number | null>(null);
  selectedService = signal<number | null>(null);
  selectedDate = signal<string>(this.scheduleService.getTodayDate());
  selectedTime = signal<string | null>(null);
  selectedCustomer = signal<Customer | null>(null);
  customerName = signal('');
  customerPhone = signal('');
  customerEmail = signal('');
  notes = signal('');
  durationMinutes = signal(30);

  // Modal de clientes
  showCustomerModal = signal(false);
  customerSearchText = signal('');

  // Computed
  availableSlots = computed(() => {
    const avail = this.availability();
    if (!avail || !avail.is_available) return [];
    return avail.slots.filter((s) => s.available);
  });

  selectedServiceDetails = computed(() => {
    const serviceId = this.selectedService();
    if (!serviceId) return null;
    return this.services().find((s) => s.id === serviceId) || null;
  });

  filteredCustomers = computed(() => {
    const search = this.customerSearchText().toLowerCase();
    if (!search) return this.customers();
    return this.customers().filter(
      c =>
        c.full_name.toLowerCase().includes(search) ||
        c.phone.includes(search) ||
        c.code.toLowerCase().includes(search)
    );
  });

  canSubmit = computed(() => {
    return (
      this.selectedEmployee() !== null &&
      this.selectedService() !== null &&
      this.selectedDate() &&
      this.selectedTime() !== null &&
      (this.selectedCustomer() !== null || this.customerName().trim().length > 0) &&
      !this.isSubmitting()
    );
  });

  // Mínima fecha seleccionable (hoy)
  minDate = this.scheduleService.getTodayDate();

  constructor() {
    addIcons({
      personOutline,
      callOutline,
      mailOutline,
      calendarOutline,
      timeOutline,
      documentTextOutline,
      checkmarkOutline,
      pricetagOutline,
      peopleOutline,
      refreshOutline,
      search,
      close,
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    // Cargar empleados
    this.scheduleService.listEmployees().subscribe({
      next: (data) => {
        this.employees.set(data);
        this.isLoadingEmployees.set(false);
      },
      error: (err) => {
        console.error('Error loading employees:', err);
        this.isLoadingEmployees.set(false);
      },
    });

    // Cargar servicios
    this.scheduleService.listServices().subscribe({
      next: (data) => {
        this.services.set(data);
        this.isLoadingServices.set(false);
      },
      error: (err) => {
        console.error('Error loading services:', err);
        this.isLoadingServices.set(false);
      },
    });

    // Cargar clientes
    this.salesService.listCustomers().subscribe();
  }

  onEmployeeChange(event: CustomEvent): void {
    this.selectedEmployee.set(event.detail.value);
    this.selectedTime.set(null);
    this.checkAvailability();
  }

  onServiceChange(event: CustomEvent): void {
    this.selectedService.set(event.detail.value);
    const service = this.selectedServiceDetails();
    if (service?.duration_minutes) {
      this.durationMinutes.set(service.duration_minutes);
    }
    this.checkAvailability();
  }

  onDateChange(event: CustomEvent): void {
    const value = event.detail.value;
    if (value) {
      // Extraer solo la fecha (YYYY-MM-DD) del datetime ISO
      this.selectedDate.set(value.split('T')[0]);
      this.selectedTime.set(null);
      this.checkAvailability();
    }
  }

  onTimeSelect(slot: TimeSlot): void {
    if (slot.available) {
      this.selectedTime.set(slot.time);
    }
  }

  checkAvailability(): void {
    const employeeId = this.selectedEmployee();
    const date = this.selectedDate();

    if (!employeeId || !date) {
      this.availability.set(null);
      return;
    }

    this.isLoadingSlots.set(true);
    this.scheduleService
      .checkAvailability({
        employee_id: employeeId,
        date: date,
        duration_minutes: this.durationMinutes(),
        interval_minutes: 15,
      })
      .subscribe({
        next: (data) => {
          this.availability.set(data);
          this.isLoadingSlots.set(false);
        },
        error: (err) => {
          console.error('Error checking availability:', err);
          this.availability.set(null);
          this.isLoadingSlots.set(false);
        },
      });
  }

  // =========================================================================
  // CLIENTES
  // =========================================================================

  /**
   * Abre el modal de clientes.
   */
  openCustomerModal(): void {
    this.customerSearchText.set('');
    this.showCustomerModal.set(true);
  }

  /**
   * Selecciona un cliente.
   */
  selectCustomer(customer: Customer): void {
    this.selectedCustomer.set(customer);
    this.customerName.set(customer.full_name);
    this.customerPhone.set(customer.phone);
    this.customerEmail.set(customer.email);
    this.showCustomerModal.set(false);
  }

  /**
   * Limpia el cliente seleccionado.
   */
  clearCustomer(): void {
    this.selectedCustomer.set(null);
    this.customerName.set('');
    this.customerPhone.set('');
    this.customerEmail.set('');
  }

  async createAppointment(): Promise<void> {
    if (!this.canSubmit()) return;

    const loading = await this.loadingController.create({
      message: 'Creando cita...',
    });
    await loading.present();

    this.isSubmitting.set(true);

    const data: AppointmentCreate = {
      employee_id: this.selectedEmployee()!,
      service_id: this.selectedService()!,
      appointment_date: this.selectedDate(),
      start_time: this.selectedTime()!,
      duration_minutes: this.durationMinutes(),
      customer_name: this.customerName().trim(),
      customer_phone: this.customerPhone().trim(),
      customer_email: this.customerEmail().trim(),
      notes: this.notes().trim(),
    };

    this.scheduleService.createAppointment(data).subscribe({
      next: async (appointment) => {
        await loading.dismiss();
        this.isSubmitting.set(false);
        await this.showToast('Cita creada exitosamente', 'success');
        // Navegar al detalle reemplazando la URL del formulario en el historial
        // Para que al volver desde el detalle vaya a la lista, no al formulario
        this.router.navigate(['/schedule/appointments', appointment.id], {
          replaceUrl: true,
        });
      },
      error: async (err) => {
        await loading.dismiss();
        this.isSubmitting.set(false);
        console.error('Error creating appointment:', err);

        let message = 'Error al crear la cita';
        if (err.error?.appointment_date) {
          message = err.error.appointment_date[0];
        } else if (err.error?.detail) {
          message = err.error.detail;
        }

        await this.showToast(message, 'danger');
      },
    });
  }

  formatCurrency(value: string | null): string {
    if (!value) return '';
    const num = parseFloat(value);
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(num);
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}
