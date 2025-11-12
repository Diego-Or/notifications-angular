import { Injectable } from "@angular/core";
import { Reminder } from "../../domain/entities/reminder.entity";

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private permission: NotificationPermission = 'default';

  constructor() {
    this.checkPermission();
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
    if (this.permission !== 'granted') {
      const granted = await this.requestPermission();
      if (!granted) return;
    }

    new Notification(title, {
      icon: '/assets/icon.png',
      badge: '/assets/badge.png',
      ...options
    });
  }

  scheduleNotification(reminder: Reminder): void {
    const now = new Date();
    const scheduled = new Date(reminder.scheduledTime);
    const delay = scheduled.getTime() - now.getTime();

    if (delay > 0) {
      setTimeout(() => {
        this.sendNotification(reminder.title, {
          body: reminder.description || 'Es hora de tu recordatorio',
          tag: reminder.id,
          requireInteraction: true
        });
      }, delay);
    }
  }

  private checkPermission(): void {
    if ('Notification' in window) {
      this.permission = Notification.permission;
    }
  }
}