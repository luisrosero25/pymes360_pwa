/**
 * Tabs Layout Page
 * Contenedor principal con tabs y menú lateral para navegación.
 */

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonTabs,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
  IonMenu,
  IonHeader,
  IonToolbar,
  IonContent,
  IonList,
  IonItem,
  IonMenuToggle,
  MenuController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  home,
  cartOutline,
  cart,
  calendarOutline,
  calendar,
  personOutline,
  person,
  settingsOutline,
  logOutOutline,
  peopleOutline,
  statsChartOutline,
  pricetagOutline,
  businessOutline,
  chevronForwardOutline,
  menuOutline,
} from 'ionicons/icons';

import { AuthService } from '../../features/auth/services/auth.service';
import { TenantService } from '../../core/services/tenant.service';

interface MenuItem {
  title: string;
  url: string;
  icon: string;
  iconActive: string;
}

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    IonTabs,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonLabel,
    IonMenu,
    IonHeader,
    IonToolbar,
    IonContent,
    IonList,
    IonItem,
    IonMenuToggle,
  ],
})
export class TabsPage implements OnInit {
  private authService = inject(AuthService);
  private tenantService = inject(TenantService);
  private router = inject(Router);
  private menuController = inject(MenuController);

  organizationName = '';
  userName = '';
  userInitials = '';

  // Menú principal (todos los módulos)
  menuItems: MenuItem[] = [
    {
      title: 'Inicio',
      url: '/tabs/dashboard',
      icon: 'home-outline',
      iconActive: 'home',
    },
    {
      title: 'Ventas',
      url: '/tabs/sales',
      icon: 'cart-outline',
      iconActive: 'cart',
    },
    {
      title: 'Agenda',
      url: '/tabs/schedule',
      icon: 'calendar-outline',
      iconActive: 'calendar',
    },
    {
      title: 'Clientes',
      url: '/tabs/customers',
      icon: 'people-outline',
      iconActive: 'people',
    },
    {
      title: 'Productos',
      url: '/tabs/products',
      icon: 'pricetag-outline',
      iconActive: 'pricetag',
    },
    {
      title: 'Reportes',
      url: '/tabs/reports',
      icon: 'stats-chart-outline',
      iconActive: 'stats-chart',
    },
  ];

  constructor() {
    addIcons({
      homeOutline,
      home,
      cartOutline,
      cart,
      calendarOutline,
      calendar,
      personOutline,
      person,
      settingsOutline,
      logOutOutline,
      peopleOutline,
      statsChartOutline,
      pricetagOutline,
      businessOutline,
      chevronForwardOutline,
      menuOutline,
    });
  }

  ngOnInit(): void {
    this.loadUserInfo();
  }

  private loadUserInfo(): void {
    const config = this.tenantService.config();
    const user = this.authService.user();

    this.organizationName = config?.organization?.name || 'Mi Empresa';
    
    if (user) {
      this.userName = user.username || user.email || 'Usuario';
      this.userInitials = this.getInitials(this.userName);
    }
  }

  private getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  async closeMenu(): Promise<void> {
    await this.menuController.close('main-menu');
  }

  async logout(): Promise<void> {
    await this.closeMenu();
    this.authService.logout();
    this.router.navigate(['/auth/login'], { replaceUrl: true });
  }

  isActive(url: string): boolean {
    return this.router.url.startsWith(url);
  }
}
