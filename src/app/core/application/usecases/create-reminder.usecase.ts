import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ReminderRepository } from '../../domain/repositories/reminder.repository';
import { Reminder } from '../../domain/entities/reminder.entity';

@Injectable({ providedIn: 'root' })
export class CreateReminderUseCase {
  constructor(private repository: ReminderRepository) {}

  execute(data: { title: string; description?: string; scheduledTime: Date }): Observable<Reminder> {
    const reminder = {
      title: data.title,
      description: data.description,
      scheduledTime: data.scheduledTime,
      isCompleted: false,
      notificationSent: false
    };
    return this.repository.create(reminder);
  }
}