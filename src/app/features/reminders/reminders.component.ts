import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Reminder } from '../../core/domain/entities/reminder.entity';
import { GetRemindersUseCase } from '../../core/application/usecases/get-reminders.usecase';
import { CreateReminderUseCase } from '../../core/application/usecases/create-reminder.usecase';
import { CompleteReminderUseCase } from '../../core/application/usecases/complete-reminder.usecase';
import { DeleteReminderUseCase } from '../../core/application/usecases/delete-reminder.usecase';
import { NotificationService } from '../../core/infrastructure/services/notification.service';

@Component({
  selector: 'app-reminders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reminders.component.html',
  styleUrls: ['./reminders.component.scss']
})
export class RemindersComponent implements OnInit {
  reminders: Reminder[] = [];
  newReminder = { title: '', description: '', time: '' };
  showDetails = false;
  notificationsEnabled = false;
  minDateTime = '';
  browserNotification: { title: string; body?: string } | null = null;
  private notificationTimer: any;

  constructor(
    private getRemindersUseCase: GetRemindersUseCase,
    private createReminderUseCase: CreateReminderUseCase,
    private completeReminderUseCase: CompleteReminderUseCase,
    private deleteReminderUseCase: DeleteReminderUseCase,
    private notificationService: NotificationService
  ) {
    this.setMinDateTime();
  }

  ngOnInit(): void {
    this.loadReminders();
    this.checkNotificationPermission();
    this.setupBrowserNotificationListener();
  }

  get upcomingReminders(): Reminder[] {
    return this.reminders.filter(r => !r.isCompleted)
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());
  }

  get completedReminders(): Reminder[] {
    return this.reminders.filter(r => r.isCompleted);
  }

  loadReminders(): void {
    this.getRemindersUseCase.execute().subscribe(reminders => {
      this.reminders = reminders;
      this.scheduleNotifications();
    });
  }

  addReminder(): void {
    if (!this.newReminder.title.trim() || !this.newReminder.time) {
      alert('Por favor completa el título y la hora');
      return;
    }

    this.createReminderUseCase.execute({
      title: this.newReminder.title,
      description: this.newReminder.description,
      scheduledTime: new Date(this.newReminder.time)
    }).subscribe(reminder => {
      this.loadReminders();
      this.notificationService.scheduleNotification(reminder);
      this.resetForm();
    });
  }

  toggleComplete(id: string): void {
    const reminder = this.reminders.find(r => r.id === id);
    if (reminder?.isCompleted) {
      // Si se está des-marcando, re-programar la notificación
      this.completeReminderUseCase.execute(id).subscribe(() => {
        this.loadReminders();
      });
    } else {
      // Si se está completando, cancelar notificación programada
      this.notificationService.cancelScheduledNotification(id);
      this.completeReminderUseCase.execute(id).subscribe(() => {
        this.loadReminders();
      });
    }
  }

  deleteReminder(id: string): void {
    if (confirm('¿Estás seguro de eliminar este recordatorio?')) {
      this.notificationService.cancelScheduledNotification(id);
      this.deleteReminderUseCase.execute(id).subscribe(() => {
        this.loadReminders();
      });
    }
  }

  async enableNotifications(): Promise<void> {
    const granted = await this.notificationService.requestPermission();
    if (granted) {
      this.notificationsEnabled = true;
      this.showBrowserNotification(
        '¡Notificaciones activadas!',
        'Recibirás alertas de tus recordatorios tanto en el navegador como en el sistema.'
      );
    } else {
      this.showBrowserNotification(
        'Notificaciones en el navegador',
        'Recibirás alertas dentro del navegador aunque no hayas dado permisos del sistema.'
      );
    }
  }

  cancelAdd(): void {
    this.resetForm();
  }

  formatTime(date: Date): string {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return `Hoy a las ${date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (days === 1) {
      return `Mañana a las ${date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('es', { 
        day: 'numeric', 
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }

  closeBrowserNotification(): void {
    this.browserNotification = null;
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }
  }

  private showBrowserNotification(title: string, body?: string): void {
    this.browserNotification = { title, body };
    
    // Auto-cerrar después de 8 segundos
    this.notificationTimer = setTimeout(() => {
      this.browserNotification = null;
    }, 8000);
  }

  private setupBrowserNotificationListener(): void {
    window.addEventListener('show-notification', ((event: CustomEvent) => {
      this.showBrowserNotification(event.detail.title, event.detail.body);
    }) as EventListener);
  }

  private resetForm(): void {
    this.newReminder = { title: '', description: '', time: '' };
    this.showDetails = false;
  }

  private setMinDateTime(): void {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    this.minDateTime = now.toISOString().slice(0, 16);
  }

  private checkNotificationPermission(): void {
    this.notificationsEnabled = Notification.permission === 'granted';
  }

  private scheduleNotifications(): void {
    this.reminders
      .filter(r => !r.isCompleted && !r.notificationSent)
      .forEach(r => this.notificationService.scheduleNotification(r));
  }
}