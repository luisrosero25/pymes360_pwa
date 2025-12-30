/**
 * Sale Detail Page
 * Muestra detalle completo de una venta con items.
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
  IonCardSubtitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonChip,
  IonSkeletonText,
  AlertController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cash,
  card,
  wallet,
  person,
  call,
  mail,
  calendar,
  time,
  trash,
  receipt,
  pricetag,
} from 'ionicons/icons';

import { SalesService } from '../../services/sales.service';
import { SaleDetail, PaymentMethodLabels } from '../../models';

@Component({
  selector: 'app-sale-detail',
  templateUrl: './sale-detail.page.html',
  styleUrls: ['./sale-detail.page.scss'],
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
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonChip,
    IonSkeletonText,
  ],
})
export class SaleDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly salesService = inject(SalesService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  // Estado
  sale = signal<SaleDetail | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  readonly paymentMethodLabels = PaymentMethodLabels;

  constructor() {
    addIcons({
      cash,
      card,
      wallet,
      person,
      call,
      mail,
      calendar,
      time,
      trash,
      receipt,
      pricetag,
    });
  }

  ngOnInit(): void {
    const saleId = this.route.snapshot.paramMap.get('id');
    if (saleId) {
      this.loadSale(parseInt(saleId, 10));
    }
  }

  /**
   * Carga detalle de la venta.
   */
  loadSale(id: number): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.salesService.getSale(id).subscribe({
      next: (sale) => {
        this.sale.set(sale);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar la venta');
        this.isLoading.set(false);
        console.error('Error loading sale:', err);
      },
    });
  }

  /**
   * Elimina la venta.
   */
  async deleteSale(): Promise<void> {
    const saleData = this.sale();
    if (!saleData) return;

    const alert = await this.alertCtrl.create({
      header: 'Eliminar Venta',
      message: `¿Estás seguro de eliminar la venta ${saleData.code}? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.salesService.deleteSale(saleData.id).subscribe({
              next: async () => {
                const toast = await this.toastCtrl.create({
                  message: 'Venta eliminada correctamente',
                  duration: 2000,
                  color: 'success',
                });
                await toast.present();
                this.router.navigate(['/sales']);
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
   * Formatea monto como moneda.
   */
  formatCurrency(amount: string | number): string {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  }

  /**
   * Retorna el ícono según método de pago.
   */
  getPaymentIcon(method: string): string {
    const icons: Record<string, string> = {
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
  getPaymentColor(method: string): string {
    const colors: Record<string, string> = {
      CASH: 'success',
      TRANSFER: 'primary',
      CREDIT_CARD: 'warning',
      DEBIT_CARD: 'secondary',
      OTHER: 'medium',
    };
    return colors[method] || 'medium';
  }
}
