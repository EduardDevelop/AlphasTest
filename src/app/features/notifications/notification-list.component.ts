import { AsyncPipe, CommonModule, DatePipe, NgClass, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { NotificationService } from '../../core/services/notification.service';
import { RoleService } from '../../core/services/role.service';
import { MARK_AS_READ_ROLES, UserRole } from '../../shared/models/role.model';
import { ShowForRoleDirective } from '../../shared/directives/show-for-role.directive';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [
    CommonModule,
    NgIf,
    NgForOf,
    AsyncPipe,
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    ShowForRoleDirective
  ],
  template: `
    <section class="notification-shell">
      <header class="notification-header">
        <div>
          <p class="notification-eyebrow">Centro de notificaciones</p>
          <h2>Actualizaciones en tiempo real</h2>
          <p class="notification-summary">Notificaciones sin leer: <strong>{{ unreadCount() }}</strong></p>
        </div>

        <mat-form-field appearance="outline" class="role-selector">
          <mat-label>Rol actual</mat-label>
          <mat-select [value]="currentRole$ | async" (selectionChange)="changeRole($event.value)">
            <mat-option *ngFor="let role of roleService.availableRoles" [value]="role">
              {{ role }}
            </mat-option>
          </mat-select>
        </mat-form-field>
      </header>

      <div aria-live="polite" aria-atomic="true" class="sr-only">
        {{ latestAnnouncement() }}
      </div>

      <section *ngIf="notifications().length; else emptyState">
        <ul role="list" class="notification-list">
          <li
            *ngFor="let notification of notifications(); trackBy: trackByNotification"
            role="listitem"
            class="notification-item"
          >
            <mat-card class="notification-card" [ngClass]="notification.type">
              <div class="notification-card__header">
                <div>
                  <p class="notification-type">{{ notification.type | titlecase }}</p>
                  <h3>{{ notification.title }}</h3>
                </div>
                <p class="notification-date">{{ notification.createdAt | date: 'short' }}</p>
              </div>

              <p class="notification-message">{{ notification.message }}</p>

              <div class="notification-meta">
                <span class="notification-status">{{ notification.read ? 'Leída' : 'No leída' }}</span>
                <button
                  type="button"
                  mat-flat-button
                  color="primary"
                  *appShowForRole="markAsReadRoles"
                  (click)="markAsRead(notification.id)"
                  [disabled]="notification.read"
                  [attr.aria-label]="'Marcar ' + notification.title + ' como leída'"
                >
                  {{ notification.read ? 'Ya leída' : 'Marcar como leída' }}
                </button>
              </div>
            </mat-card>
          </li>
        </ul>
      </section>

      <ng-template #emptyState>
        <div class="empty-state" role="status">
          <h3>No hay notificaciones</h3>
          <p>Las nuevas notificaciones aparecerán aquí automáticamente.</p>
        </div>
      </ng-template>
    </section>
  `,
  styles: [
    `
      .notification-shell {
        max-width: 980px;
        margin: 0 auto;
        padding: 1rem;
        display: grid;
        gap: 1.5rem;
      }

      .notification-header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
      }

      .notification-eyebrow {
        margin: 0 0 0.5rem;
        font-size: 0.875rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: #555;
      }

      .notification-summary {
        margin: 0.5rem 0 0;
        color: #444;
      }

      .role-selector {
        min-width: 220px;
      }

      .notification-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 1rem;
      }

      .notification-card {
        width: 100%;
        border-radius: 1rem;
      }

      .notification-card__header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: flex-start;
        margin-bottom: 1rem;
      }

      .notification-type {
        margin: 0 0 0.25rem;
        font-size: 0.75rem;
        font-weight: 700;
        color: #666;
        text-transform: uppercase;
      }

      .notification-date {
        margin: 0;
        color: #777;
      }

      .notification-message {
        margin: 0 0 1rem;
        color: #333;
      }

      .notification-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .notification-status {
        font-weight: 600;
        color: #444;
      }

      .empty-state {
        padding: 2rem;
        border: 1px dashed #cbd5e1;
        border-radius: 1rem;
        text-align: center;
        background: #f8fafc;
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotificationListComponent {
  readonly notifications;
  readonly unreadCount;
  readonly currentRole$;
  readonly latestAnnouncement = signal('Esperando nuevas notificaciones...');
  readonly markAsReadRoles: UserRole[] = MARK_AS_READ_ROLES;

  constructor(
    private notificationService: NotificationService,
    public roleService: RoleService
  ) {
    this.notifications = this.notificationService.notifications;
    this.unreadCount = this.notificationService.unreadCount;
    this.currentRole$ = this.roleService.currentRole$;

    this.notificationService.notification$.subscribe((notification) => {
      this.latestAnnouncement.set(`Nueva notificación: ${notification.title}`);
    });
  }

  markAsRead(id: string): void {
    this.notificationService.markAsRead(id);
  }

  changeRole(role: UserRole): void {
    this.roleService.setRole(role);
  }

  trackByNotification(_: number, notification: { id: string }): string {
    return notification.id;
  }
}
