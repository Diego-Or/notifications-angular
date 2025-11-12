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
  template: `
    <div class="container">
      <!-- Notificación en el navegador -->
      <div class="browser-notification" *ngIf="browserNotification" [@slideDown]>
        <div class="notification-content">
          <div class="notification-icon">🔔</div>
          <div class="notification-text">
            <h4>{{ browserNotification.title }}</h4>
            <p *ngIf="browserNotification.body">{{ browserNotification.body }}</p>
          </div>
          <button (click)="closeBrowserNotification()" class="btn-close">✕</button>
        </div>
      </div>

      <header class="header">
        <h1>📋 Mis Recordatorios</h1>
        <button 
          class="btn-notification" 
          (click)="enableNotifications()"
          *ngIf="!notificationsEnabled">
          🔔 Activar Notificaciones
        </button>
      </header>

      <!-- Formulario de creación rápida -->
      <div class="quick-add">
        <input 
          type="text" 
          [(ngModel)]="newReminder.title"
          (keyup.enter)="showDetails = true"
          placeholder="¿Qué quieres recordar?"
          class="input-title">
        
        <div class="details" *ngIf="showDetails">
          <textarea 
            [(ngModel)]="newReminder.description"
            placeholder="Descripción (opcional)"
            class="input-description"></textarea>
          
          <div class="time-picker">
            <input 
              type="datetime-local" 
              [(ngModel)]="newReminder.time"
              [min]="minDateTime"
              class="input-time">
          </div>
          
          <div class="actions">
            <button (click)="cancelAdd()" class="btn-secondary">Cancelar</button>
            <button (click)="addReminder()" class="btn-primary">Crear Recordatorio</button>
          </div>
        </div>
      </div>

      <!-- Lista de recordatorios -->
      <div class="reminders-list">
        <div class="section" *ngIf="upcomingReminders.length > 0">
          <h2>Próximos</h2>
          <div 
            *ngFor="let reminder of upcomingReminders" 
            class="reminder-card"
            [class.completed]="reminder.isCompleted">
            <div class="reminder-header">
              <input 
                type="checkbox" 
                [checked]="reminder.isCompleted"
                (change)="toggleComplete(reminder.id)"
                class="checkbox">
              <h3>{{ reminder.title }}</h3>
            </div>
            <p *ngIf="reminder.description" class="description">{{ reminder.description }}</p>
            <div class="reminder-footer">
              <span class="time">
                🕐 {{ formatTime(reminder.scheduledTime) }}
              </span>
              <button (click)="deleteReminder(reminder.id)" class="btn-delete">
                🗑️
              </button>
            </div>
          </div>
        </div>

        <div class="section" *ngIf="completedReminders.length > 0">
          <h2>Completados</h2>
          <div 
            *ngFor="let reminder of completedReminders" 
            class="reminder-card completed">
            <div class="reminder-header">
              <input 
                type="checkbox" 
                [checked]="true"
                (change)="toggleComplete(reminder.id)"
                class="checkbox">
              <h3>{{ reminder.title }}</h3>
            </div>
            <button (click)="deleteReminder(reminder.id)" class="btn-delete">
              🗑️
            </button>
          </div>
        </div>

        <div class="empty-state" *ngIf="reminders.length === 0">
          <p>No tienes recordatorios aún</p>
          <p class="hint">Crea uno para empezar</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      position: relative;
    }

    .browser-notification {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 1000;
      max-width: 400px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      animation: slideInRight 0.3s ease;
    }

    @keyframes slideInRight {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .notification-content {
      display: flex;
      align-items: flex-start;
      padding: 16px;
      gap: 12px;
    }

    .notification-icon {
      font-size: 28px;
      flex-shrink: 0;
    }

    .notification-text {
      flex: 1;
      min-width: 0;
    }

    .notification-text h4 {
      margin: 0 0 4px 0;
      font-size: 16px;
      color: #1a1a1a;
      font-weight: 600;
    }

    .notification-text p {
      margin: 0;
      font-size: 14px;
      color: #666;
    }

    .btn-close {
      background: none;
      border: none;
      font-size: 20px;
      color: #999;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .btn-close:hover {
      background: #f0f0f0;
      color: #333;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    h1 {
      font-size: 28px;
      margin: 0;
      color: #1a1a1a;
    }

    .btn-notification {
      padding: 8px 16px;
      background: #4CAF50;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.2s;
    }

    .btn-notification:hover {
      background: #45a049;
    }

    .quick-add {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      margin-bottom: 30px;
    }

    .input-title {
      width: 100%;
      padding: 12px;
      font-size: 16px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      outline: none;
      transition: border 0.2s;
    }

    .input-title:focus {
      border-color: #2196F3;
    }

    .details {
      margin-top: 15px;
      animation: slideDown 0.3s ease;
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .input-description {
      width: 100%;
      padding: 12px;
      font-size: 14px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      outline: none;
      resize: vertical;
      min-height: 60px;
      margin-bottom: 10px;
      font-family: inherit;
    }

    .input-time {
      width: 100%;
      padding: 12px;
      font-size: 14px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      outline: none;
      margin-bottom: 15px;
    }

    .actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }

    .btn-primary, .btn-secondary {
      padding: 10px 20px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn-primary {
      background: #2196F3;
      color: white;
    }

    .btn-primary:hover {
      background: #1976D2;
    }

    .btn-secondary {
      background: #f5f5f5;
      color: #666;
    }

    .btn-secondary:hover {
      background: #e0e0e0;
    }

    .section {
      margin-bottom: 30px;
    }

    .section h2 {
      font-size: 18px;
      color: #666;
      margin-bottom: 15px;
    }

    .reminder-card {
      background: white;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 12px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.08);
      transition: all 0.2s;
    }

    .reminder-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.12);
      transform: translateY(-2px);
    }

    .reminder-card.completed {
      opacity: 0.6;
    }

    .reminder-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }

    .checkbox {
      width: 20px;
      height: 20px;
      cursor: pointer;
    }

    .reminder-card h3 {
      margin: 0;
      font-size: 16px;
      color: #1a1a1a;
      flex: 1;
    }

    .reminder-card.completed h3 {
      text-decoration: line-through;
    }

    .description {
      margin: 8px 0 8px 32px;
      color: #666;
      font-size: 14px;
    }

    .reminder-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
    }

    .time {
      font-size: 13px;
      color: #888;
      margin-left: 32px;
    }

    .btn-delete {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 18px;
      padding: 4px 8px;
      opacity: 0.6;
      transition: opacity 0.2s;
    }

    .btn-delete:hover {
      opacity: 1;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #999;
    }

    .empty-state p {
      margin: 10px 0;
    }

    .hint {
      font-size: 14px;
    }

    @media (max-width: 480px) {
      .browser-notification {
        left: 20px;
        right: 20px;
        max-width: none;
      }
    }
  `]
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