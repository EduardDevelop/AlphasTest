import { computed, effect, Injectable, signal, Signal, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { interval, map, Subject, Subscription } from 'rxjs';
import { NotificationItem, NotificationType } from '../../shared/models/notification.model';

const STORAGE_KEY = 'angular-notifications-test.notifications';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  #notifications = signal<NotificationItem[]>(this.loadNotifications());
  readonly notifications: Signal<NotificationItem[]> = computed(() => this.#notifications());
  readonly unreadCount = computed(() => this.#notifications().filter((notification) => !notification.read).length);
  readonly unreadNotifications = computed(() => this.#notifications().filter((notification) => !notification.read));

  private readonly notificationStream = new Subject<NotificationItem>();
  readonly notification$ = this.notificationStream.asObservable();
  private readonly simulationSubscription = new Subscription();

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      effect(() => {
        const serialized = this.#notifications().map((notification) => ({
          ...notification,
          createdAt: notification.createdAt.toISOString()
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
      });

      this.startSimulation();
    }
  }

  markAsRead(id: string): void {
    this.#notifications.update((notifications) =>
      notifications.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  }

  private loadNotifications(): NotificationItem[] {
    if (!isPlatformBrowser(this.platformId)) {
      return this.getInitialNotifications();
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return this.getInitialNotifications();
    }

    try {
      const parsed = JSON.parse(raw) as Array<Record<string, unknown>>;
      if (!Array.isArray(parsed)) {
        return this.getInitialNotifications();
      }

      return parsed.map((item) => ({
        id: String(item['id'] ?? this.generateId()),
        title: String(item['title'] ?? 'Notificación'),
        message: String(item['message'] ?? ''),
        type: this.getNotificationType(String(item['type'] ?? 'info')),
        read: Boolean(item['read'] ?? false),
        createdAt: new Date(String(item['createdAt'] ?? new Date().toISOString()))
      }));
    } catch {
      return this.getInitialNotifications();
    }
  }

  private getInitialNotifications(): NotificationItem[] {
    return [
      {
        id: this.generateId(),
        title: 'Bienvenida',
        message: 'Este es un mensaje de ejemplo para tu centro de notificaciones.',
        type: 'info',
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 5)
      },
      {
        id: this.generateId(),
        title: 'Actualización del sistema',
        message: 'Se ha aplicado una nueva política de seguridad en la plataforma.',
        type: 'warning',
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 15)
      }
    ];
  }

  private startSimulation(): void {
    this.simulationSubscription.add(
      interval(15000)
        .pipe(map(() => this.createSimulatedNotification()))
        .subscribe((notification) => {
          this.#notifications.update((notifications) => [notification, ...notifications]);
          this.notificationStream.next(notification);
        })
    );
  }

  private createSimulatedNotification(): NotificationItem {
    const types: NotificationType[] = ['info', 'success', 'warning', 'error'];
    const type = types[Math.floor(Math.random() * types.length)];
    const title = `Nueva ${type} ${new Date().toLocaleTimeString('es-ES')}`;

    return {
      id: this.generateId(),
      title,
      message: `Notificación generada automáticamente de tipo ${type}.`,
      type,
      read: false,
      createdAt: new Date()
    };
  }

  private generateId(): string {
    return Math.random().toString(36).slice(2, 11);
  }

  private getNotificationType(value: string): NotificationType {
    return ['info', 'warning', 'success', 'error'].includes(value) ? (value as NotificationType) : 'info';
  }
}
