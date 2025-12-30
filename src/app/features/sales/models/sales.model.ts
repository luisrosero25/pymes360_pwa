/**
 * Modelos del módulo de ventas.
 * Basados en los serializers del backend:
 * - apps/sales/api/serializers/sale.py
 * - apps/sales/api/serializers/product.py
 * - apps/sales/api/serializers/customer.py
 */

// ============================================================================
// PAGINATION - Respuesta paginada de Django REST Framework
// ============================================================================

/**
 * Respuesta paginada genérica de Django REST Framework.
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ============================================================================
// ENUMS / CONSTANTS
// ============================================================================

/**
 * Tipos de producto.
 * Corresponde a ProductType en backend.
 */
export type ProductType = 'SERVICE' | 'PRODUCT';

export const ProductTypeLabels: Record<ProductType, string> = {
  SERVICE: 'Servicio',
  PRODUCT: 'Producto',
};

/**
 * Tipos de comisión.
 * Corresponde a CommissionType en backend.
 */
export type CommissionType = 'NONE' | 'PERCENTAGE' | 'FIXED';

export const CommissionTypeLabels: Record<CommissionType, string> = {
  NONE: 'Sin comisión',
  PERCENTAGE: 'Porcentaje',
  FIXED: 'Monto fijo',
};

/**
 * Métodos de pago.
 * Corresponde a PaymentMethod en backend.
 */
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'OTHER';

export const PaymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: 'Efectivo',
  TRANSFER: 'Transferencia',
  CREDIT_CARD: 'Tarjeta de Crédito',
  DEBIT_CARD: 'Tarjeta de Débito',
  OTHER: 'Otro',
};

// ============================================================================
// PRODUCT MODELS
// ============================================================================

/**
 * Producto/Servicio en lista.
 * Corresponde a ProductListSerializer.
 */
export interface Product {
  id: number;
  code: string;
  name: string;
  product_type: ProductType;
  product_type_display: string;
  price: string | null;
  category: string;
  commission_type: CommissionType;
  commission_type_display: string;
  commission_value: string;
  is_active: boolean;
  created_at: string;
}

/**
 * Producto detalle completo.
 * Corresponde a ProductDetailSerializer.
 */
export interface ProductDetail extends Product {
  supply_cost: string;
  supply_cost_percentage: string;
  deduct_supply_before_commission: boolean;
  description: string;
  updated_at: string;
}

/**
 * Request para crear/actualizar producto.
 * Corresponde a ProductCreateUpdateSerializer.
 */
export interface ProductCreateRequest {
  name: string;
  product_type: ProductType;
  price?: number | null;
  supply_cost?: number;
  supply_cost_percentage?: number;
  deduct_supply_before_commission?: boolean;
  commission_type?: CommissionType;
  commission_value?: number;
  category?: string;
  description?: string;
  is_active?: boolean;
}

// ============================================================================
// CUSTOMER MODELS
// ============================================================================

/**
 * Cliente en lista.
 * Corresponde a CustomerListSerializer.
 */
export interface Customer {
  id: number;
  code: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  email: string;
  is_active: boolean;
  total_purchases: string;
  visit_count: number;
  created_at: string;
}

/**
 * Cliente detalle completo.
 * Corresponde a CustomerDetailSerializer.
 */
export interface CustomerDetail extends Customer {
  address: string;
  city: string;
  birth_date: string | null;
  notes: string;
  preferences: Record<string, unknown>;
  last_visit: string | null;
  updated_at: string;
}

/**
 * Request para crear/actualizar cliente.
 * Corresponde a CustomerCreateUpdateSerializer.
 */
export interface CustomerCreateRequest {
  first_name: string;
  last_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  birth_date?: string | null;
  notes?: string;
  preferences?: Record<string, unknown>;
  is_active?: boolean;
}

// ============================================================================
// SALE ITEM MODELS
// ============================================================================

/**
 * Ítem de venta.
 * Corresponde a SaleItemSerializer.
 */
export interface SaleItem {
  id: number;
  product_id?: number;
  product_detail?: Product;
  description: string;
  quantity: string;
  unit_price: string;
  subtotal: string;
  commission_amount: string;
  commission_percentage: string;
  supply_cost_amount: string;
  commission_base_amount: string;
  supply_cost_override?: string | null;
  order: number;
}

/**
 * Ítem para crear venta.
 */
export interface SaleItemCreate {
  product_id?: number;
  description?: string;
  quantity: number;
  unit_price: number;
  supply_cost_override?: number | null;
  order?: number;
}

// ============================================================================
// SALE MODELS
// ============================================================================

/**
 * Venta en lista.
 * Corresponde a SaleListSerializer.
 */
export interface Sale {
  id: number;
  code: string;
  amount: string;
  payment_method: PaymentMethod;
  payment_method_display: string;
  sale_date: string;
  sale_time: string;
  seller: number;
  seller_name: string;
  customer_name: string;
  items_count: number;
  commission_amount: string;
  supply_cost_amount: string;
  created_at: string;
}

/**
 * Venta detalle completo.
 * Corresponde a SaleDetailSerializer.
 */
export interface SaleDetail extends Sale {
  customer?: number;
  customer_detail?: Customer;
  customer_phone: string;
  customer_email: string;
  items: SaleItem[];
  net_margin: string;
  notes: string;
  is_synced: boolean;
  synced_at: string | null;
  updated_at: string;
}

/**
 * Request para crear venta.
 * Corresponde a SaleCreateSerializer.
 */
export interface SaleCreateRequest {
  payment_method: PaymentMethod;
  seller: number;
  customer?: number | null;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  notes?: string;
  items: SaleItemCreate[];
}

// ============================================================================
// STATS MODELS
// ============================================================================

/**
 * Estadísticas del día.
 * Corresponde al response de /stats/today/
 */
export interface SalesStatsToday {
  total_sales: number;
  total_amount: number;
  total_commission: number;
  total_margin: number;
}

/**
 * Estadísticas por vendedor.
 * Corresponde al response de /stats/by-seller/
 */
export interface SalesStatsBySeller {
  seller__id: number;
  seller__username: string;
  seller__first_name: string;
  total_sales: number;
  total_amount: number;
  total_commission: number;
}

/**
 * Top producto.
 * Corresponde al response de /stats/top-products/
 */
export interface TopProduct {
  product_id: number;
  product_code: string;
  product_name: string;
  total_quantity: string;
  total_amount: string;
  times_sold: number;
}

// ============================================================================
// FILTER / PAGINATION MODELS
// ============================================================================

/**
 * Filtros para listar ventas.
 */
export interface SaleFilters {
  seller?: number;
  customer?: number;
  payment_method?: PaymentMethod;
  date_from?: string;
  date_to?: string;
  search?: string;
}

/**
 * Filtros para listar productos.
 */
export interface ProductFilters {
  search?: string;
  product_type?: ProductType;
  category?: string;
  include_inactive?: boolean;
}

/**
 * Filtros para listar clientes.
 */
export interface CustomerFilters {
  search?: string;
  is_active?: boolean;
  city?: string;
  include_inactive?: boolean;
}
