/**
 * Products List Page
 * Lista de productos/servicios con filtros y búsqueda.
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
  IonIcon,
  IonSearchbar,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonChip,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonSegment,
  IonSegmentButton,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { pricetag, cube, construct, chevronForward } from 'ionicons/icons';

import { SalesService } from '../../services/sales.service';
import { Product, ProductType, ProductTypeLabels } from '../../models';

@Component({
  selector: 'app-products-list',
  templateUrl: './products-list.page.html',
  styleUrls: ['./products-list.page.scss'],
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
    IonIcon,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonChip,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    IonSegment,
    IonSegmentButton,
  ],
})
export class ProductsListPage implements OnInit {
  private readonly salesService = inject(SalesService);
  private readonly router = inject(Router);

  // Estado
  readonly products = this.salesService.products;
  readonly isLoading = this.salesService.isLoading;

  // Filtros
  searchText = signal('');
  selectedType = signal<ProductType | 'ALL'>('ALL');

  // Labels
  readonly productTypeLabels = ProductTypeLabels;

  // Computed
  readonly filteredProducts = computed(() => {
    let result = this.products();
    const search = this.searchText().toLowerCase();
    const type = this.selectedType();

    // Filtrar por búsqueda
    if (search) {
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(search) ||
          p.code.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search)
      );
    }

    // Filtrar por tipo
    if (type !== 'ALL') {
      result = result.filter(p => p.product_type === type);
    }

    return result;
  });

  readonly serviceCount = computed(() =>
    this.products().filter(p => p.product_type === 'SERVICE').length
  );

  readonly productCount = computed(() =>
    this.products().filter(p => p.product_type === 'PRODUCT').length
  );

  constructor() {
    addIcons({ pricetag, cube, construct, chevronForward });
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  /**
   * Carga productos.
   */
  loadProducts(): void {
    this.salesService.listProducts().subscribe();
  }

  /**
   * Maneja el refresh.
   */
  handleRefresh(event: RefresherCustomEvent): void {
    this.loadProducts();
    setTimeout(() => event.target.complete(), 1000);
  }

  /**
   * Busca productos.
   */
  onSearch(event: CustomEvent): void {
    this.searchText.set(event.detail.value || '');
  }

  /**
   * Cambia el tipo de producto seleccionado.
   */
  onTypeChange(event: CustomEvent): void {
    this.selectedType.set(event.detail.value || 'ALL');
  }

  /**
   * Navega al detalle del producto.
   */
  viewProduct(product: Product): void {
    // Por ahora solo mostramos info básica
    console.log('Product detail:', product);
  }

  /**
   * Formatea monto como moneda.
   */
  formatCurrency(amount: string | null): string {
    if (!amount) return '-';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(parseFloat(amount));
  }

  /**
   * Retorna el ícono según tipo de producto.
   */
  getTypeIcon(type: ProductType): string {
    return type === 'SERVICE' ? 'construct' : 'cube';
  }

  /**
   * Retorna el color según tipo de producto.
   */
  getTypeColor(type: ProductType): string {
    return type === 'SERVICE' ? 'primary' : 'tertiary';
  }
}
