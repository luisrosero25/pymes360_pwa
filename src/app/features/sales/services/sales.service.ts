/**
 * Sales Service
 * Servicio para gestión de ventas, productos y clientes.
 * Comunicación con API del backend: /api/v1/sales/
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap, map } from 'rxjs';

import { ApiService } from '../../../core/services/api.service';
import {
  Sale,
  SaleDetail,
  SaleCreateRequest,
  SaleFilters,
  Product,
  ProductDetail,
  ProductFilters,
  ProductCreateRequest,
  Customer,
  CustomerDetail,
  CustomerFilters,
  CustomerCreateRequest,
  SalesStatsToday,
  SalesStatsBySeller,
  TopProduct,
  PaginatedResponse,
} from '../models';

/**
 * Endpoints de la API de ventas.
 */
const API_ENDPOINTS = {
  // Sales
  sales: 'api/v1/sales/sales/',
  saleDetail: (id: number) => `api/v1/sales/sales/${id}/`,
  
  // Products
  products: 'api/v1/sales/products/',
  productDetail: (id: number) => `api/v1/sales/products/${id}/`,
  
  // Customers
  customers: 'api/v1/sales/customers/',
  customerDetail: (id: number) => `api/v1/sales/customers/${id}/`,
  
  // Stats
  statsToday: 'api/v1/sales/stats/today/',
  statsBySeller: 'api/v1/sales/stats/by-seller/',
  statsTopProducts: 'api/v1/sales/stats/top-products/',
};

@Injectable({
  providedIn: 'root',
})
export class SalesService {
  private readonly api = inject(ApiService);

  // =========================================================================
  // STATE - Signals para estado reactivo
  // =========================================================================

  /** Lista de ventas cargadas */
  private readonly _sales = signal<Sale[]>([]);
  public readonly sales = this._sales.asReadonly();

  /** Lista de productos cargados */
  private readonly _products = signal<Product[]>([]);
  public readonly products = this._products.asReadonly();

  /** Lista de clientes cargados */
  private readonly _customers = signal<Customer[]>([]);
  public readonly customers = this._customers.asReadonly();

  /** Estadísticas del día */
  private readonly _statsToday = signal<SalesStatsToday | null>(null);
  public readonly statsToday = this._statsToday.asReadonly();

  /** Indicador de carga */
  private readonly _isLoading = signal(false);
  public readonly isLoading = this._isLoading.asReadonly();

  /** Productos activos (para selects) */
  public readonly activeProducts = computed(() => 
    this._products().filter(p => p.is_active)
  );

  /** Clientes activos (para selects) */
  public readonly activeCustomers = computed(() => 
    this._customers().filter(c => c.is_active)
  );

  // =========================================================================
  // SALES - Métodos para ventas
  // =========================================================================

  /**
   * Lista ventas con filtros opcionales.
   * La API retorna respuesta paginada.
   */
  listSales(filters?: SaleFilters): Observable<Sale[]> {
    this._isLoading.set(true);
    const params = this.buildFilterParams(filters);
    
    return this.api.get<PaginatedResponse<Sale>>(API_ENDPOINTS.sales, { params }).pipe(
      tap({
        next: (response) => {
          this._sales.set(response.results);
          this._isLoading.set(false);
        },
        error: () => this._isLoading.set(false),
      }),
      // Mapear para devolver solo el array de resultados
      tap(() => {}),
      // Transform to return just the array
      map((response) => response.results)
    );
  }

  /**
   * Obtiene detalle de una venta.
   */
  getSale(id: number): Observable<SaleDetail> {
    this._isLoading.set(true);
    
    return this.api.get<SaleDetail>(API_ENDPOINTS.saleDetail(id)).pipe(
      tap({
        next: () => this._isLoading.set(false),
        error: () => this._isLoading.set(false),
      })
    );
  }

  /**
   * Crea una nueva venta.
   */
  createSale(data: SaleCreateRequest): Observable<SaleDetail> {
    this._isLoading.set(true);
    
    return this.api.post<SaleDetail>(API_ENDPOINTS.sales, data).pipe(
      tap({
        next: (sale) => {
          // Agregar a la lista local
          const current = this._sales();
          this._sales.set([sale, ...current]);
          this._isLoading.set(false);
        },
        error: () => this._isLoading.set(false),
      })
    );
  }

  /**
   * Elimina una venta (soft delete).
   */
  deleteSale(id: number): Observable<void> {
    this._isLoading.set(true);
    
    return this.api.delete<void>(API_ENDPOINTS.saleDetail(id)).pipe(
      tap({
        next: () => {
          // Remover de la lista local
          const current = this._sales();
          this._sales.set(current.filter(s => s.id !== id));
          this._isLoading.set(false);
        },
        error: () => this._isLoading.set(false),
      })
    );
  }

  // =========================================================================
  // PRODUCTS - Métodos para productos
  // =========================================================================

  /**
   * Lista productos con filtros opcionales.
   * La API retorna respuesta paginada.
   */
  listProducts(filters?: ProductFilters): Observable<Product[]> {
    this._isLoading.set(true);
    const params = this.buildFilterParams(filters);
    
    return this.api.get<PaginatedResponse<Product>>(API_ENDPOINTS.products, { params }).pipe(
      tap({
        next: (response) => {
          this._products.set(response.results);
          this._isLoading.set(false);
        },
        error: () => this._isLoading.set(false),
      }),
      map((response) => response.results)
    );
  }

  /**
   * Obtiene detalle de un producto.
   */
  getProduct(id: number): Observable<ProductDetail> {
    return this.api.get<ProductDetail>(API_ENDPOINTS.productDetail(id));
  }

  /**
   * Crea un nuevo producto.
   */
  createProduct(data: ProductCreateRequest): Observable<ProductDetail> {
    this._isLoading.set(true);
    
    return this.api.post<ProductDetail>(API_ENDPOINTS.products, data).pipe(
      tap({
        next: () => {
          this._isLoading.set(false);
          // Recargar lista de productos
          this.listProducts().subscribe();
        },
        error: () => this._isLoading.set(false),
      })
    );
  }

  /**
   * Actualiza un producto.
   */
  updateProduct(id: number, data: Partial<ProductCreateRequest>): Observable<ProductDetail> {
    return this.api.patch<ProductDetail>(API_ENDPOINTS.productDetail(id), data).pipe(
      tap(() => {
        // Recargar lista de productos
        this.listProducts().subscribe();
      })
    );
  }

  /**
   * Elimina un producto (soft delete).
   */
  deleteProduct(id: number): Observable<void> {
    return this.api.delete<void>(API_ENDPOINTS.productDetail(id)).pipe(
      tap(() => {
        const current = this._products();
        this._products.set(current.filter(p => p.id !== id));
      })
    );
  }

  // =========================================================================
  // CUSTOMERS - Métodos para clientes
  // =========================================================================

  /**
   * Lista clientes con filtros opcionales.
   * La API retorna respuesta paginada.
   */
  listCustomers(filters?: CustomerFilters): Observable<Customer[]> {
    this._isLoading.set(true);
    const params = this.buildFilterParams(filters);
    
    return this.api.get<PaginatedResponse<Customer>>(API_ENDPOINTS.customers, { params }).pipe(
      tap({
        next: (response) => {
          this._customers.set(response.results);
          this._isLoading.set(false);
        },
        error: () => this._isLoading.set(false),
      }),
      map((response) => response.results)
    );
  }

  /**
   * Obtiene detalle de un cliente.
   */
  getCustomer(id: number): Observable<CustomerDetail> {
    return this.api.get<CustomerDetail>(API_ENDPOINTS.customerDetail(id));
  }

  /**
   * Crea un nuevo cliente.
   */
  createCustomer(data: CustomerCreateRequest): Observable<CustomerDetail> {
    this._isLoading.set(true);
    
    return this.api.post<CustomerDetail>(API_ENDPOINTS.customers, data).pipe(
      tap({
        next: () => {
          this._isLoading.set(false);
          // Recargar lista de clientes
          this.listCustomers().subscribe();
        },
        error: () => this._isLoading.set(false),
      })
    );
  }

  /**
   * Actualiza un cliente.
   */
  updateCustomer(id: number, data: Partial<CustomerCreateRequest>): Observable<CustomerDetail> {
    return this.api.patch<CustomerDetail>(API_ENDPOINTS.customerDetail(id), data).pipe(
      tap(() => {
        // Recargar lista de clientes
        this.listCustomers().subscribe();
      })
    );
  }

  /**
   * Elimina un cliente (soft delete).
   */
  deleteCustomer(id: number): Observable<void> {
    return this.api.delete<void>(API_ENDPOINTS.customerDetail(id)).pipe(
      tap(() => {
        const current = this._customers();
        this._customers.set(current.filter(c => c.id !== id));
      })
    );
  }

  // =========================================================================
  // STATS - Métodos para estadísticas
  // =========================================================================

  /**
   * Obtiene estadísticas del día.
   */
  getStatsToday(): Observable<SalesStatsToday> {
    return this.api.get<SalesStatsToday>(API_ENDPOINTS.statsToday).pipe(
      tap((stats) => this._statsToday.set(stats))
    );
  }

  /**
   * Obtiene estadísticas por vendedor.
   */
  getStatsBySeller(): Observable<SalesStatsBySeller[]> {
    return this.api.get<SalesStatsBySeller[]>(API_ENDPOINTS.statsBySeller);
  }

  /**
   * Obtiene top productos del día.
   */
  getTopProducts(limit: number = 10): Observable<TopProduct[]> {
    return this.api.get<TopProduct[]>(API_ENDPOINTS.statsTopProducts, {
      params: { limit: limit.toString() },
    });
  }

  // =========================================================================
  // HELPERS
  // =========================================================================

  /**
   * Construye params para filtros.
   */
  private buildFilterParams<T extends object>(filters?: T): Record<string, string> {
    if (!filters) return {};

    const params: Record<string, string> = {};
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params[key] = String(value);
      }
    });

    return params;
  }

  /**
   * Limpia el estado local.
   */
  clearState(): void {
    this._sales.set([]);
    this._products.set([]);
    this._customers.set([]);
    this._statsToday.set(null);
    this._isLoading.set(false);
  }
}
