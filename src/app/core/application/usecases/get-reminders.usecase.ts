import { Injectable } from "@angular/core";
import { Reminder } from "../../domain/entities/reminder.entity";
import { ReminderRepository } from "../../domain/repositories/reminder.repository";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class GetRemindersUseCase {
  constructor(private repository: ReminderRepository) {}

  execute(): Observable<Reminder[]> {
    return this.repository.getAll();
  }
}