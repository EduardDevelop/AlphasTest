export type NotificationType = 'info' | 'warning' | 'success' | 'error';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: Date;
  read: boolean;
  type: NotificationType;
}
