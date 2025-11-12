import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ReminderRepository } from "../../domain/repositories/reminder.repository";

@Injectable({ providedIn: 'root' })
export class DeleteReminderUseCase {
  constructor(private repository: ReminderRepository) {}

  execute(id: string): Observable<void> {
    return this.repository.delete(id);
  }
}