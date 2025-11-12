import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reminder } from '../../domain/entities/reminder.entity';
import { ReminderRepository } from '../../domain/repositories/reminder.repository';

@Injectable({ providedIn: 'root' })
export class LocalReminderRepository extends ReminderRepository {
  private reminders$ = new BehaviorSubject<Reminder[]>([]);
  private readonly STORAGE_KEY = 'reminders';

  constructor() {
    super();
    this.loadFromStorage();
  }

  getAll(): Observable<Reminder[]> {
    return this.reminders$.asObservable();
  }

  getById(id: string): Observable<Reminder | null> {
    return this.reminders$.pipe(
      map(reminders => reminders.find(r => r.id === id) || null)
    );
  }

  create(reminder: Omit<Reminder, 'id' | 'createdAt'>): Observable<Reminder> {
    const newReminder: Reminder = {
      ...reminder,
      id: this.generateId(),
      createdAt: new Date()
    };
    
    const current = this.reminders$.value;
    const updated = [...current, newReminder];
    this.reminders$.next(updated);
    this.saveToStorage(updated);
    
    return of(newReminder);
  }

  update(id: string, updates: Partial<Reminder>): Observable<Reminder> {
    const current = this.reminders$.value;
    const index = current.findIndex(r => r.id === id);
    
    if (index === -1) {
      throw new Error('Reminder not found');
    }
    
    const updated = [...current];
    updated[index] = { ...updated[index], ...updates };
    this.reminders$.next(updated);
    this.saveToStorage(updated);
    
    return of(updated[index]);
  }

  delete(id: string): Observable<void> {
    const current = this.reminders$.value;
    const updated = current.filter(r => r.id !== id);
    this.reminders$.next(updated);
    this.saveToStorage(updated);
    return of(void 0);
  }

  private loadFromStorage(): void {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      const reminders = JSON.parse(stored).map((r: any) => ({
        ...r,
        scheduledTime: new Date(r.scheduledTime),
        createdAt: new Date(r.createdAt)
      }));
      this.reminders$.next(reminders);
    }
  }

  private saveToStorage(reminders: Reminder[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(reminders));
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}