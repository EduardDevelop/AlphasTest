import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-notification-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="notification-card">
      <ng-content></ng-content>
    </article>
  `,
  styles: [
    `
      .notification-card {
        display: block;
        padding: 1rem;
        border-radius: 1rem;
        background: white;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      }
    `
  ]
})
export class NotificationCardComponent {}
