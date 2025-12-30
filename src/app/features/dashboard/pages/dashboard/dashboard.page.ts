/**
 * Dashboard Page
 * Página principal después del login.
 */

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonIcon,
  IonMenuButton,
  IonCard,
  IonCardContent,
  IonCardTitle,
  IonGrid,
  IonRow,
  IonCol,
  IonAvatar,
  IonChip,
  IonLabel,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  logOutOutline,
  personCircleOutline,
  cartOutline,
  cashOutline,
  peopleOutline,
  calendarOutline,
  statsChartOutline,
  settingsOutline,
  pricetagOutline,
  menuOutline,
} from 'ionicons/icons';

import { AuthService } from '../../../auth/services/auth.service';
import { TenantService } from '../../../../core/services/tenant.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonIcon,
    IonMenuButton,
    IonCard,
    IonCardContent,
    IonCardTitle,
    IonGrid,
    IonRow,
    IonCol,
    IonAvatar,
    IonChip,
    IonLabel,
  ],
})
export class DashboardPage {
  private readonly authService = inject(AuthService);
  private readonly tenantService = inject(TenantService);
  private readonly router = inject(Router);

  // Datos del usuario
  user = this.authService.user;
  userName = this.authService.userName;
  userRole = this.authService.userRole;

  // Datos del tenant
  organizationName = this.tenantService.organizationName;
  organizationLogo = this.tenantService.organizationLogo;

  // Módulos del dashboard
  modules = [
    {
      title: 'Ventas',
      icon: 'cart-outline',
      color: 'primary',
      route: '/tabs/sales',
      description: 'Registrar ventas',
    },
    {
      title: 'Agenda',
      icon: 'calendar-outline',
      color: 'success',
      route: '/tabs/schedule',
      description: 'Citas y eventos',
    },
    {
      title: 'Clientes',
      icon: 'people-outline',
      color: 'tertiary',
      route: '/tabs/customers',
      description: 'Gestión de clientes',
    },
    {
      title: 'Productos',
      icon: 'pricetag-outline',
      color: 'warning',
      route: '/tabs/products',
      description: 'Catálogo de productos',
    },
    {
      title: 'Reportes',
      icon: 'stats-chart-outline',
      color: 'secondary',
      route: '/tabs/reports',
      description: 'Estadísticas',
    },
    {
      title: 'Mi Perfil',
      icon: 'person-circle-outline',
      color: 'medium',
      route: '/tabs/profile',
      description: 'Configuración',
    },
  ];

  constructor() {
    addIcons({ 
      logOutOutline,
      personCircleOutline,
      cartOutline,
      cashOutline,
      peopleOutline,
      calendarOutline,
      statsChartOutline,
      settingsOutline,
      pricetagOutline,
      menuOutline,
    });
  }

  /**
   * Cierra sesión.
   */
  async logout(): Promise<void> {
    await this.authService.logout();
  }

  /**
   * Navega a un módulo.
   */
  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  /**
   * Obtiene el label del rol.
   */
  getRoleLabel(role: string | null): string {
    const labels: Record<string, string> = {
      super_admin: 'Super Admin',
      org_admin: 'Administrador',
      manager: 'Gerente',
      employee: 'Colaborador',
      viewer: 'Visualizador',
    };
    return role ? labels[role] || role : '';
  }
}
