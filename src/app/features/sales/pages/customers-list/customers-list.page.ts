/**
 * Customers List Page
 * Lista de clientes con búsqueda.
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
  IonSearchbar,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonAvatar,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonFab,
  IonFabButton,
  IonModal,
  IonInput,
  RefresherCustomEvent,
  ToastController,
  LoadingController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { person, add, call, mail, chevronForward, close, checkmark } from 'ionicons/icons';

import { SalesService } from '../../services/sales.service';
import { Customer, CustomerCreateRequest } from '../../models';

@Component({
  selector: 'app-customers-list',
  templateUrl: './customers-list.page.html',
  styleUrls: ['./customers-list.page.scss'],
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
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonAvatar,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    IonFab,
    IonFabButton,
    IonModal,
    IonInput,
  ],
})
export class CustomersListPage implements OnInit {
  private readonly salesService = inject(SalesService);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  private readonly loadingCtrl = inject(LoadingController);

  // Estado
  readonly customers = this.salesService.customers;
  readonly isLoading = this.salesService.isLoading;

  // Filtros
  searchText = signal('');

  // Modal crear cliente
  showCreateModal = signal(false);
  newCustomer = signal<CustomerCreateRequest>({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
  });

  // Computed
  readonly filteredCustomers = computed(() => {
    const search = this.searchText().toLowerCase();
    if (!search) return this.customers();
    return this.customers().filter(
      c =>
        c.full_name.toLowerCase().includes(search) ||
        c.phone.includes(search) ||
        c.email.toLowerCase().includes(search) ||
        c.code.toLowerCase().includes(search)
    );
  });

  constructor() {
    addIcons({ person, add, call, mail, chevronForward, close, checkmark });
  }

  ngOnInit(): void {
    this.loadCustomers();
  }

  /**
   * Carga clientes.
   */
  loadCustomers(): void {
    this.salesService.listCustomers().subscribe();
  }

  /**
   * Maneja el refresh.
   */
  handleRefresh(event: RefresherCustomEvent): void {
    this.loadCustomers();
    setTimeout(() => event.target.complete(), 1000);
  }

  /**
   * Busca clientes.
   */
  onSearch(event: CustomEvent): void {
    this.searchText.set(event.detail.value || '');
  }

  /**
   * Abre modal para crear cliente.
   */
  openCreateModal(): void {
    this.newCustomer.set({
      first_name: '',
      last_name: '',
      phone: '',
      email: '',
    });
    this.showCreateModal.set(true);
  }

  /**
   * Actualiza un campo del nuevo cliente.
   */
  updateField(field: keyof CustomerCreateRequest, value: string): void {
    this.newCustomer.update(c => ({ ...c, [field]: value }));
  }

  /**
   * Crea un nuevo cliente.
   */
  async createCustomer(): Promise<void> {
    const data = this.newCustomer();
    
    if (!data.first_name?.trim()) {
      const toast = await this.toastCtrl.create({
        message: 'El nombre es requerido',
        duration: 2000,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Creando cliente...',
    });
    await loading.present();

    this.salesService.createCustomer(data).subscribe({
      next: async (customer) => {
        await loading.dismiss();
        this.showCreateModal.set(false);
        const toast = await this.toastCtrl.create({
          message: `Cliente ${customer.full_name} creado`,
          duration: 2000,
          color: 'success',
        });
        await toast.present();
      },
      error: async (error) => {
        await loading.dismiss();
        console.error('Error creating customer:', error);
        const toast = await this.toastCtrl.create({
          message: error.error?.detail || 'Error al crear cliente',
          duration: 2000,
          color: 'danger',
        });
        await toast.present();
      },
    });
  }

  /**
   * Navega al detalle del cliente.
   */
  viewCustomer(customer: Customer): void {
    // Por ahora solo mostramos info básica
    console.log('Customer detail:', customer);
  }

  /**
   * Formatea monto como moneda.
   */
  formatCurrency(amount: string): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(parseFloat(amount));
  }

  /**
   * Obtiene las iniciales del nombre.
   */
  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
}
