/**
 * Login Page
 * Página de inicio de sesión con email y contraseña.
 */

import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonSpinner,
  IonText,
  IonIcon,
  IonInputPasswordToggle,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  mailOutline, 
  lockClosedOutline,
  logInOutline,
  alertCircleOutline,
  businessOutline,
} from 'ionicons/icons';

import { AuthService, LoginResult } from '../../services/auth.service';
import { TenantService } from '../../../../core/services/tenant.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonSpinner,
    IonText,
    IonIcon,
    IonInputPasswordToggle,
  ],
})
export class LoginPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly tenantService = inject(TenantService);
  private readonly router = inject(Router);

  form: FormGroup;
  isLoading = this.authService.isLoading;
  errorMessage = signal<string | null>(null);

  // Información del tenant
  organizationName = this.tenantService.organizationName;
  organizationLogo = this.tenantService.organizationLogo;

  constructor() {
    addIcons({ 
      mailOutline, 
      lockClosedOutline,
      logInOutline,
      alertCircleOutline,
      businessOutline,
    });

    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void {
    // Verificar que el tenant esté configurado
    if (!this.tenantService.isConfigured()) {
      this.router.navigate(['/verify-contract']);
    }
  }

  /**
   * Realiza el login.
   */
  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);

    const { email, password } = this.form.value;

    const result: LoginResult = await this.authService.login({ email, password });

    if (result.success) {
      this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
    } else {
      this.errorMessage.set(result.message || 'Error al iniciar sesión.');
    }
  }

  /**
   * Navega a cambiar organización.
   */
  changeOrganization(): void {
    this.tenantService.clearConfig();
    this.router.navigate(['/verify-contract']);
  }

  /**
   * Helper para mostrar errores de campos.
   */
  getFieldError(field: string): string | null {
    const control = this.form.get(field);
    
    if (!control?.touched || !control.errors) {
      return null;
    }

    if (control.errors['required']) {
      return 'Este campo es requerido.';
    }

    if (control.errors['email']) {
      return 'Ingresa un email válido.';
    }

    if (control.errors['minlength']) {
      return `Mínimo ${control.errors['minlength'].requiredLength} caracteres.`;
    }

    return null;
  }
}
