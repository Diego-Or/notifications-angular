export interface Reminder {
  id: string;
  title: string;
  description?: string;
  scheduledTime: Date;
  isCompleted: boolean;
  createdAt: Date;
  notificationSent: boolean;
}
