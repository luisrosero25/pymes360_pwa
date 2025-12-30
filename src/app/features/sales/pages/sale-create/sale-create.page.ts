/**
 * Sale Create Page
 * Formulario para crear nueva venta con items.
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
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonModal,
  IonSearchbar,
  IonNote,
  IonFooter,
  ToastController,
  LoadingController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  add,
  remove,
  trash,
  cart,
  person,
  search,
  close,
  checkmark,
  pricetag,
} from 'ionicons/icons';

import { SalesService } from '../../services/sales.service';
import { AuthService } from '../../../auth/services/auth.service';
import {
  Product,
  Customer,
  SaleItemCreate,
  SaleCreateRequest,
  PaymentMethod,
  PaymentMethodLabels,
} from '../../models';

interface CartItem extends SaleItemCreate {
  product?: Product;
  name: string;
  description: string;
  supply_cost_override?: number | null;
}

@Component({
  selector: 'app-sale-create',
  templateUrl: './sale-create.page.html',
  styleUrls: ['./sale-create.page.scss'],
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
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonBadge,
    IonModal,
    IonSearchbar,
    IonNote,
    IonFooter,
  ],
})
export class SaleCreatePage implements OnInit {
  private readonly salesService = inject(SalesService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  private readonly loadingCtrl = inject(LoadingController);

  // State
  readonly products = this.salesService.products;
  readonly customers = this.salesService.customers;
  readonly isLoading = this.salesService.isLoading;

  // Form data
  paymentMethod = signal<PaymentMethod>('CASH');
  selectedCustomer = signal<Customer | null>(null);
  customerName = signal('');
  customerPhone = signal('');
  customerEmail = signal('');
  notes = signal('');
  cartItems = signal<CartItem[]>([]);

  // Modals
  showProductModal = signal(false);
  showCustomerModal = signal(false);
  productSearchText = signal('');
  customerSearchText = signal('');

  // Labels
  readonly paymentMethodLabels = PaymentMethodLabels;
  readonly paymentMethods: PaymentMethod[] = ['CASH', 'TRANSFER', 'CREDIT_CARD', 'DEBIT_CARD', 'OTHER'];

  // Computed
  readonly filteredProducts = computed(() => {
    const search = this.productSearchText().toLowerCase();
    if (!search) return this.products();
    return this.products().filter(
      p => p.name.toLowerCase().includes(search) || p.code.toLowerCase().includes(search)
    );
  });

  readonly filteredCustomers = computed(() => {
    const search = this.customerSearchText().toLowerCase();
    if (!search) return this.customers();
    return this.customers().filter(
      c =>
        c.full_name.toLowerCase().includes(search) ||
        c.phone.includes(search) ||
        c.code.toLowerCase().includes(search)
    );
  });

  readonly cartTotal = computed(() => {
    return this.cartItems().reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  });

  readonly cartItemCount = computed(() => {
    return this.cartItems().reduce((sum, item) => sum + item.quantity, 0);
  });

  readonly canSubmit = computed(() => {
    return (
      this.cartItems().length > 0 &&
      (this.selectedCustomer() !== null || this.customerName().trim() !== '')
    );
  });

  constructor() {
    addIcons({
      add,
      remove,
      trash,
      cart,
      person,
      search,
      close,
      checkmark,
      pricetag,
    });
  }

  ngOnInit(): void {
    // Cargar productos y clientes
    this.salesService.listProducts().subscribe();
    this.salesService.listCustomers().subscribe();
  }

  // =========================================================================
  // PRODUCTOS
  // =========================================================================

  /**
   * Abre el modal de productos.
   */
  openProductModal(): void {
    this.productSearchText.set('');
    this.showProductModal.set(true);
  }

  /**
   * Agrega un producto al carrito.
   */
  addProduct(product: Product): void {
    const existingIndex = this.cartItems().findIndex(
      item => item.product_id === product.id
    );

    if (existingIndex >= 0) {
      // Incrementar cantidad si ya existe
      const items = [...this.cartItems()];
      items[existingIndex].quantity += 1;
      this.cartItems.set(items);
    } else {
      // Agregar nuevo item
      const newItem: CartItem = {
        product_id: product.id,
        product: product,
        name: product.name,
        description: product.name, // Descripción por defecto es el nombre
        quantity: 1,
        unit_price: product.price ? parseFloat(product.price) : 0,
        supply_cost_override: null,
        order: this.cartItems().length,
      };
      this.cartItems.set([...this.cartItems(), newItem]);
    }

    this.showProductModal.set(false);
  }

  /**
   * Incrementa cantidad de un item.
   */
  incrementQuantity(index: number): void {
    const items = [...this.cartItems()];
    items[index].quantity += 1;
    this.cartItems.set(items);
  }

  /**
   * Decrementa cantidad de un item.
   */
  decrementQuantity(index: number): void {
    const items = [...this.cartItems()];
    if (items[index].quantity > 1) {
      items[index].quantity -= 1;
      this.cartItems.set(items);
    }
  }

  /**
   * Elimina un item del carrito.
   */
  removeItem(index: number): void {
    const items = this.cartItems().filter((_, i) => i !== index);
    this.cartItems.set(items);
  }

  /**
   * Actualiza el precio de un item.
   */
  updatePrice(index: number, event: CustomEvent): void {
    const value = event.detail.value;
    const price = parseFloat(value) || 0;
    const items = [...this.cartItems()];
    items[index].unit_price = price;
    this.cartItems.set(items);
  }

  /**
   * Actualiza la descripción de un item.
   */
  updateDescription(index: number, event: CustomEvent): void {
    const value = event.detail.value || '';
    const items = [...this.cartItems()];
    items[index].description = value;
    this.cartItems.set(items);
  }

  /**
   * Actualiza el costo de insumos de un item.
   */
  updateSupplyCost(index: number, event: CustomEvent): void {
    const value = event.detail.value;
    const cost = value ? parseFloat(value) : null;
    const items = [...this.cartItems()];
    items[index].supply_cost_override = cost;
    this.cartItems.set(items);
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

  // =========================================================================
  // SUBMIT
  // =========================================================================

  /**
   * Crea la venta.
   */
  async createSale(): Promise<void> {
    if (!this.canSubmit()) {
      const toast = await this.toastCtrl.create({
        message: 'Agrega al menos un producto y un cliente',
        duration: 2000,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Registrando venta...',
    });
    await loading.present();

    // Obtener el usuario actual como vendedor
    const currentUser = this.authService.user();
    if (!currentUser) {
      await loading.dismiss();
      const toast = await this.toastCtrl.create({
        message: 'Error: No se pudo obtener el usuario actual',
        duration: 2000,
        color: 'danger',
      });
      await toast.present();
      return;
    }

    // Preparar items
    const items: SaleItemCreate[] = this.cartItems().map((item, index) => ({
      product_id: item.product_id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      supply_cost_override: item.supply_cost_override,
      order: index,
    }));

    // Preparar request
    const request: SaleCreateRequest = {
      payment_method: this.paymentMethod(),
      seller: currentUser.id,
      customer: this.selectedCustomer()?.id ?? null,
      customer_name: this.customerName(),
      customer_phone: this.customerPhone(),
      customer_email: this.customerEmail(),
      notes: this.notes(),
      items,
    };

    this.salesService.createSale(request).subscribe({
      next: async (sale) => {
        await loading.dismiss();
        const toast = await this.toastCtrl.create({
          message: `Venta ${sale.code} registrada exitosamente`,
          duration: 3000,
          color: 'success',
        });
        await toast.present();
        this.router.navigate(['/sales', sale.id]);
      },
      error: async (error) => {
        await loading.dismiss();
        console.error('Error creating sale:', error);
        const toast = await this.toastCtrl.create({
          message: error.error?.detail || 'Error al registrar la venta',
          duration: 3000,
          color: 'danger',
        });
        await toast.present();
      },
    });
  }

  /**
   * Formatea monto como moneda.
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  }
}
