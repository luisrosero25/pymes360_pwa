/**
 * Verify Contract Page
 * Página para verificar contrato del tenant antes de acceder a la app.
 */

import { Component, inject, signal } from '@angular/core';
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
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  documentTextOutline, 
  businessOutline, 
  checkmarkCircleOutline,
  alertCircleOutline,
} from 'ionicons/icons';

import { TenantService, VerifyContractResult } from '../../../../core/services/tenant.service';

@Component({
  selector: 'app-verify-contract',
  templateUrl: './verify-contract.page.html',
  styleUrls: ['./verify-contract.page.scss'],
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
  ],
})
export class VerifyContractPage {
  private readonly fb = inject(FormBuilder);
  private readonly tenantService = inject(TenantService);
  private readonly router = inject(Router);

  form: FormGroup;
  isLoading = this.tenantService.isLoading;
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor() {
    // Registrar iconos
    addIcons({ 
      documentTextOutline, 
      businessOutline, 
      checkmarkCircleOutline,
      alertCircleOutline,
    });

    // Inicializar formulario
    this.form = this.fb.group({
      nit: ['', [Validators.required, Validators.minLength(6)]],
      contract_number: ['', [Validators.required]],
    });
  }

  /**
   * Verifica el contrato.
   */
  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.successMessage.set(null);

    const { nit, contract_number } = this.form.value;

    const result: VerifyContractResult = await this.tenantService.verifyContract({
      nit,
      contract_number,
    });

    if (result.success && result.config) {
      this.successMessage.set(`¡Bienvenido a ${result.config.organization.name}!`);
      
      // Esperar un momento para mostrar el mensaje de éxito
      setTimeout(() => {
        this.router.navigate(['/auth/login']);
      }, 1500);
    } else {
      this.errorMessage.set(result.message || 'Error al verificar el contrato.');
    }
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

    if (control.errors['minlength']) {
      return `Mínimo ${control.errors['minlength'].requiredLength} caracteres.`;
    }

    return null;
  }
}
