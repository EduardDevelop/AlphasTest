import { Component } from '@angular/core';
import { NotificationListComponent } from './features/notifications/notification-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NotificationListComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'AlphasTest';
}
