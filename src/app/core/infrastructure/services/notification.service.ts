import { Injectable } from "@angular/core";
import { Reminder } from "../../domain/entities/reminder.entity";

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private permission: NotificationPermission = 'default';
  private scheduledTimers = new Map<string, number>();
  private audioContext: AudioContext | null = null;

  constructor() {
    this.checkPermission();
    this.initAudioContext();
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Este navegador no soporta notificaciones');
      return false;
    }

    if (this.permission === 'granted') {
      return true;
    }

    const permission = await Notification.requestPermission();
    this.permission = permission;
    return permission === 'granted';
  }

  async sendNotification(title: string, options?: NotificationOptions): Promise<void> {
    // Reproducir sonido en el navegador
    this.playNotificationSound();
    
    // Intentar enviar notificación del sistema
    if (this.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/assets/icon.png',
        badge: '/assets/badge.png',
        // Wvibrate: [200, 100, 200],
        ...options
      });

      // Auto-cerrar después de 10 segundos
      setTimeout(() => notification.close(), 10000);
    } else {
      // Fallback: mostrar notificación en el navegador
      this.showInBrowserNotification(title, options?.body);
    }
  }

  scheduleNotification(reminder: Reminder): void {
    // Cancelar timer anterior si existe
    this.cancelScheduledNotification(reminder.id);

    const now = new Date();
    const scheduled = new Date(reminder.scheduledTime);
    const delay = scheduled.getTime() - now.getTime();

    if (delay > 0 && delay <= 2147483647) { // Max setTimeout value
      const timerId = window.setTimeout(() => {
        this.sendNotification(reminder.title, {
          body: reminder.description || 'Es hora de tu recordatorio',
          tag: reminder.id,
          requireInteraction: true
        });
        this.scheduledTimers.delete(reminder.id);
      }, delay);
      
      this.scheduledTimers.set(reminder.id, timerId);
    }
  }

  cancelScheduledNotification(reminderId: string): void {
    const timerId = this.scheduledTimers.get(reminderId);
    if (timerId) {
      clearTimeout(timerId);
      this.scheduledTimers.delete(reminderId);
    }
  }

  private showInBrowserNotification(title: string, body?: string): void {
    const event = new CustomEvent('show-notification', {
      detail: { title, body }
    });
    window.dispatchEvent(event);
  }

  private initAudioContext(): void {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('AudioContext no disponible');
    }
  }

  private playNotificationSound(): void {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      // Configurar sonido de notificación
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.3);
    } catch (e) {
      console.warn('No se pudo reproducir el sonido');
    }
  }

  private checkPermission(): void {
    if ('Notification' in window) {
      this.permission = Notification.permission;
    }
  }
}