import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ALL_ROLES, UserRole } from '../../shared/models/role.model';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly defaultRole: UserRole = 'Admin';
  private readonly currentRoleSubject = new BehaviorSubject<UserRole>(this.defaultRole);

  readonly currentRole$: Observable<UserRole> = this.currentRoleSubject.asObservable();

  get currentRole(): UserRole {
    return this.currentRoleSubject.getValue();
  }

  get availableRoles(): UserRole[] {
    return [...ALL_ROLES];
  }

  setRole(role: UserRole): void {
    this.currentRoleSubject.next(role);
  }
}
