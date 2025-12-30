/**
 * Sales List Page
 * Lista de ventas con filtros, búsqueda y FAB para nueva venta.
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
  IonMenuButton,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonBadge,
  IonChip,
  IonRefresher,
  IonRefresherContent,
  IonFab,
  IonFabButton,
  IonSkeletonText,
  IonSelect,
  IonSelectOption,
  RefresherCustomEvent,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  AlertController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  add,
  funnel,
  cash,
  card,
  wallet,
  chevronForward,
  close,
  checkmark,
  trash,
  eye,
  menuOutline,
} from 'ionicons/icons';

import { SalesService } from '../../services/sales.service';
import { Sale, PaymentMethod, PaymentMethodLabels, SaleFilters } from '../../models';

@Component({
  selector: 'app-sales-list',
  templateUrl: './sales-list.page.html',
  styleUrls: ['./sales-list.page.scss'],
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
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonBadge,
    IonChip,
    IonRefresher,
    IonRefresherContent,
    IonFab,
    IonFabButton,
    IonSkeletonText,
    IonSelect,
    IonSelectOption,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
  ],
})
export class SalesListPage implements OnInit {
  private readonly salesService = inject(SalesService);
  private readonly router = inject(Router);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  // Estado
  readonly sales = this.salesService.sales;
  readonly isLoading = this.salesService.isLoading;

  // Filtros
  searchText = signal('');
  selectedPaymentMethod = signal<PaymentMethod | ''>('');
  dateFrom = signal<string | null>(null);
  dateTo = signal<string | null>(null);
  showFilters = signal(false);

  // Labels para métodos de pago
  readonly paymentMethodLabels = PaymentMethodLabels;
  readonly paymentMethods: PaymentMethod[] = ['CASH', 'TRANSFER', 'CREDIT_CARD', 'DEBIT_CARD', 'OTHER'];

  // Total del día
  readonly todayTotal = computed(() => {
    return this.sales().reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
  });

  constructor() {
    addIcons({
      add,
      funnel,
      cash,
      card,
      wallet,
      chevronForward,
      close,
      checkmark,
      trash,
      eye,
      menuOutline,
    });
  }

  ngOnInit(): void {
    this.loadSales();
  }

  /**
   * Carga ventas del día.
   */
  loadSales(): void {
    const today = new Date().toISOString().split('T')[0];
    const filters: SaleFilters = {
      date_from: this.dateFrom() ?? today,
      date_to: this.dateTo() ?? today,
    };

    if (this.searchText()) {
      filters.search = this.searchText();
    }

    if (this.selectedPaymentMethod()) {
      filters.payment_method = this.selectedPaymentMethod() as PaymentMethod;
    }

    this.salesService.listSales(filters).subscribe();
  }

  /**
   * Maneja el refresh pull-to-refresh.
   */
  handleRefresh(event: RefresherCustomEvent): void {
    this.loadSales();
    setTimeout(() => event.target.complete(), 1000);
  }

  /**
   * Busca ventas.
   */
  onSearch(event: CustomEvent): void {
    this.searchText.set(event.detail.value || '');
    this.loadSales();
  }

  /**
   * Cambia el método de pago seleccionado.
   */
  onPaymentMethodChange(event: CustomEvent): void {
    this.selectedPaymentMethod.set(event.detail.value || '');
    this.loadSales();
  }

  /**
   * Limpia filtros.
   */
  clearFilters(): void {
    this.searchText.set('');
    this.selectedPaymentMethod.set('');
    this.dateFrom.set(null);
    this.dateTo.set(null);
    this.loadSales();
  }

  /**
   * Navega al detalle de una venta.
   */
  viewSale(sale: Sale): void {
    this.router.navigate(['/sales', sale.id]);
  }

  /**
   * Navega a crear nueva venta.
   */
  createSale(): void {
    this.router.navigate(['/sales/new']);
  }

  /**
   * Elimina una venta.
   */
  async deleteSale(sale: Sale): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar Venta',
      message: `¿Estás seguro de eliminar la venta ${sale.code}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.salesService.deleteSale(sale.id).subscribe({
              next: async () => {
                const toast = await this.toastCtrl.create({
                  message: 'Venta eliminada correctamente',
                  duration: 2000,
                  color: 'success',
                });
                await toast.present();
              },
              error: async () => {
                const toast = await this.toastCtrl.create({
                  message: 'Error al eliminar la venta',
                  duration: 2000,
                  color: 'danger',
                });
                await toast.present();
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }

  /**
   * Retorna el ícono según método de pago.
   */
  getPaymentIcon(method: PaymentMethod): string {
    const icons: Record<PaymentMethod, string> = {
      CASH: 'cash',
      TRANSFER: 'wallet',
      CREDIT_CARD: 'card',
      DEBIT_CARD: 'card',
      OTHER: 'wallet',
    };
    return icons[method] || 'wallet';
  }

  /**
   * Retorna el color según método de pago.
   */
  getPaymentColor(method: PaymentMethod): string {
    const colors: Record<PaymentMethod, string> = {
      CASH: 'success',
      TRANSFER: 'primary',
      CREDIT_CARD: 'warning',
      DEBIT_CARD: 'secondary',
      OTHER: 'medium',
    };
    return colors[method] || 'medium';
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
}
