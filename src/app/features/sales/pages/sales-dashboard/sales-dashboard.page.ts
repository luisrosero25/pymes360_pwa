/**
 * Sales Dashboard Page
 * Dashboard con estadísticas del día, top productos y ventas por vendedor.
 */

import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonBadge,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonGrid,
  IonRow,
  IonCol,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  statsChart,
  trendingUp,
  trendingDown,
  cash,
  people,
  pricetag,
  cart,
  analytics,
} from 'ionicons/icons';

import { SalesService } from '../../services/sales.service';
import { SalesStatsToday, SalesStatsBySeller, TopProduct } from '../../models';

@Component({
  selector: 'app-sales-dashboard',
  templateUrl: './sales-dashboard.page.html',
  styleUrls: ['./sales-dashboard.page.scss'],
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
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonBadge,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    IonGrid,
    IonRow,
    IonCol,
  ],
})
export class SalesDashboardPage implements OnInit {
  private readonly salesService = inject(SalesService);
  private readonly router = inject(Router);

  // Estado
  readonly statsToday = this.salesService.statsToday;
  statsBySeller = signal<SalesStatsBySeller[]>([]);
  topProducts = signal<TopProduct[]>([]);
  isLoading = signal(true);

  constructor() {
    addIcons({
      statsChart,
      trendingUp,
      trendingDown,
      cash,
      people,
      pricetag,
      cart,
      analytics,
    });
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  /**
   * Carga todos los datos del dashboard.
   */
  loadDashboard(): void {
    this.isLoading.set(true);

    // Cargar estadísticas del día
    this.salesService.getStatsToday().subscribe({
      next: () => this.checkLoadingComplete(),
      error: () => this.checkLoadingComplete(),
    });

    // Cargar estadísticas por vendedor
    this.salesService.getStatsBySeller().subscribe({
      next: (stats) => {
        this.statsBySeller.set(stats);
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete(),
    });

    // Cargar top productos
    this.salesService.getTopProducts(5).subscribe({
      next: (products) => {
        this.topProducts.set(products);
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete(),
    });
  }

  private loadCount = 0;
  private checkLoadingComplete(): void {
    this.loadCount++;
    if (this.loadCount >= 3) {
      this.isLoading.set(false);
      this.loadCount = 0;
    }
  }

  /**
   * Maneja el refresh.
   */
  handleRefresh(event: RefresherCustomEvent): void {
    this.loadDashboard();
    setTimeout(() => event.target.complete(), 1000);
  }

  /**
   * Navega a la lista de ventas.
   */
  goToSales(): void {
    this.router.navigate(['/sales']);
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
    }).format(value || 0);
  }

  /**
   * Formatea monto de forma compacta.
   */
  formatCompact(amount: string | number): string {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    const safeValue = value || 0;
    if (safeValue >= 1000000) {
      return `$${(safeValue / 1000000).toFixed(1)}M`;
    } else if (safeValue >= 1000) {
      return `$${(safeValue / 1000).toFixed(0)}K`;
    }
    return this.formatCurrency(safeValue);
  }

  /**
   * Calcula el ticket promedio.
   */
  getAverageTicket(stats: SalesStatsToday): number {
    if (!stats.total_sales || stats.total_sales === 0) {
      return 0;
    }
    return stats.total_amount / stats.total_sales;
  }
}
