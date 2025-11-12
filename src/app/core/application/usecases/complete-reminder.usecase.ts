import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ReminderRepository } from "../../domain/repositories/reminder.repository";
import { Reminder } from "../../domain/entities/reminder.entity";

@Injectable({ providedIn: 'root' })
export class CompleteReminderUseCase {
  constructor(private repository: ReminderRepository) {}

  execute(id: string): Observable<Reminder> {
    return this.repository.update(id, { isCompleted: true });
  }
}