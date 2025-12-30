/**
 * Profile Page
 * Página de perfil del usuario.
 */

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonMenuButton,
  IonIcon,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonCard,
  IonCardContent,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personCircleOutline,
  logOutOutline,
  shieldCheckmarkOutline,
  notificationsOutline,
  helpCircleOutline,
  informationCircleOutline,
  businessOutline,
  menuOutline,
} from 'ionicons/icons';

import { AuthService } from '../../../auth/services/auth.service';
import { TenantService } from '../../../../core/services/tenant.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonMenuButton,
    IonIcon,
    IonButton,
    IonList,
    IonItem,
    IonLabel,
    IonCard,
    IonCardContent,
  ],
})
export class ProfilePage implements OnInit {
  private authService = inject(AuthService);
  private tenantService = inject(TenantService);
  private router = inject(Router);
  private alertController = inject(AlertController);

  userName = '';
  userEmail = '';
  userInitials = '';
  organizationName = '';

  constructor() {
    addIcons({
      personCircleOutline,
      logOutOutline,
      shieldCheckmarkOutline,
      notificationsOutline,
      helpCircleOutline,
      informationCircleOutline,
      businessOutline,
      menuOutline,
    });
  }

  ngOnInit(): void {
    this.loadUserInfo();
  }

  private loadUserInfo(): void {
    const user = this.authService.user();
    const config = this.tenantService.config();

    if (user) {
      this.userName = user.username || 'Usuario';
      this.userEmail = user.email || '';
      this.userInitials = this.getInitials(this.userName);
    }

    this.organizationName = config?.organization?.name || 'Mi Empresa';
  }

  private getInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  async confirmLogout(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que deseas cerrar sesión?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          role: 'destructive',
          handler: () => {
            this.logout();
          },
        },
      ],
    });

    await alert.present();
  }

  private logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login'], { replaceUrl: true });
  }
}
