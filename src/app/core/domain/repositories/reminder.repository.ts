import { Observable } from 'rxjs';
import { Reminder } from '../entities/reminder.entity';

export abstract class ReminderRepository {
  abstract getAll(): Observable<Reminder[]>;
  abstract getById(id: string): Observable<Reminder | null>;
  abstract create(reminder: Omit<Reminder, 'id' | 'createdAt'>): Observable<Reminder>;
  abstract update(id: string, reminder: Partial<Reminder>): Observable<Reminder>;
  abstract delete(id: string): Observable<void>;
}