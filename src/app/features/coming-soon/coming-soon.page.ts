/**
 * Coming Soon Page
 * Página placeholder para módulos no implementados.
 */

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonMenuButton,
  IonIcon,
  IonButton,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  constructOutline,
  arrowBackOutline,
  peopleOutline,
  pricetagOutline,
  statsChartOutline,
  menuOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-coming-soon',
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button>
            <ion-icon name="menu-outline"></ion-icon>
          </ion-menu-button>
        </ion-buttons>
        <ion-title>{{ title }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="coming-soon-container">
        <div class="icon-wrapper">
          <ion-icon [name]="icon"></ion-icon>
        </div>
        <h2>Próximamente</h2>
        <p>El módulo de <strong>{{ title }}</strong> estará disponible muy pronto.</p>
        <p class="subtitle">Estamos trabajando para ofrecerte la mejor experiencia.</p>
        
        <ion-button fill="outline" (click)="goBack()">
          <ion-icon name="arrow-back-outline" slot="start"></ion-icon>
          Volver al Inicio
        </ion-button>
      </div>
    </ion-content>
  `,
  styles: [`
    .coming-soon-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      min-height: 70vh;
      padding: 2rem;
    }

    .icon-wrapper {
      width: 6rem;
      height: 6rem;
      border-radius: 50%;
      background: rgba(var(--primary-rgb), 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1.5rem;

      ion-icon {
        font-size: 3rem;
        color: rgb(var(--primary-rgb));
      }
    }

    h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--sash-text-color);
      margin: 0 0 0.75rem;
    }

    p {
      font-size: 1rem;
      color: var(--sash-text-muted);
      margin: 0 0 0.5rem;
      max-width: 280px;

      strong {
        color: rgb(var(--primary-rgb));
      }
    }

    .subtitle {
      font-size: 0.875rem;
      margin-bottom: 2rem;
    }

    ion-button {
      --border-radius: 0.5rem;
    }
  `],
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
  ],
})
export class ComingSoonPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  title = 'Módulo';
  icon = 'construct-outline';

  constructor() {
    addIcons({
      constructOutline,
      arrowBackOutline,
      peopleOutline,
      pricetagOutline,
      statsChartOutline,
      menuOutline,
    });
  }

  ngOnInit(): void {
    const data = this.route.snapshot.data;
    if (data['title']) {
      this.title = data['title'];
    }
    if (data['icon']) {
      this.icon = data['icon'];
    }
  }

  goBack(): void {
    this.router.navigate(['/tabs/dashboard']);
  }
}
