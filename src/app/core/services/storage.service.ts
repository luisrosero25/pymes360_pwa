/**
 * Storage Service
 * Servicio centralizado para manejo de almacenamiento local.
 * Usa Capacitor Preferences para persistencia multiplataforma.
 */

import { Injectable, inject } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private readonly prefix = environment.storagePrefix;

  /**
   * Guarda un valor en el almacenamiento local.
   */
  async set(key: string, value: unknown): Promise<void> {
    const storageKey = this.prefix + key;
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    
    await Preferences.set({
      key: storageKey,
      value: stringValue,
    });
  }

  /**
   * Obtiene un valor del almacenamiento local.
   */
  async get<T>(key: string): Promise<T | null> {
    const storageKey = this.prefix + key;
    const { value } = await Preferences.get({ key: storageKey });
    
    if (value === null) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  /**
   * Elimina un valor del almacenamiento local.
   */
  async remove(key: string): Promise<void> {
    const storageKey = this.prefix + key;
    await Preferences.remove({ key: storageKey });
  }

  /**
   * Limpia todo el almacenamiento de la app.
   */
  async clear(): Promise<void> {
    await Preferences.clear();
  }

  /**
   * Verifica si una key existe.
   */
  async exists(key: string): Promise<boolean> {
    const value = await this.get(key);
    return value !== null;
  }
}
