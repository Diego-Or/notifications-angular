import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';
import { RemindersComponent } from './features/reminders/reminders.component';
import { ReminderRepository } from './core/domain/repositories/reminder.repository';
import { LocalReminderRepository } from './core/infrastructure/repositories/local-reminder.repository';



/* export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes), provideServiceWorker('ngsw-worker.js', {
            enabled: !isDevMode(),
            registrationStrategy: 'registerWhenStable:30000'
          })
  ]
};
*/

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([
      { path: '', component: RemindersComponent }
    ]),
    { provide: ReminderRepository, useClass: LocalReminderRepository }
  ]
};
