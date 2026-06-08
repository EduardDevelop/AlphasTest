import { Directive, Input, TemplateRef, ViewContainerRef, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { RoleService } from '../../core/services/role.service';
import { UserRole } from '../models/role.model';

@Directive({
  selector: '[appShowForRole]',
  standalone: true
})
export class ShowForRoleDirective implements OnDestroy {
  private subscription = new Subscription();
  private roles: UserRole[] = [];
  private hasView = false;

  @Input()
  set appShowForRole(value: UserRole | UserRole[]) {
    this.roles = Array.isArray(value) ? value : [value];
    this.updateView();
  }

  constructor(
    private templateRef: TemplateRef<unknown>,
    private viewContainer: ViewContainerRef,
    private roleService: RoleService
  ) {
    this.subscription.add(
      this.roleService.currentRole$.subscribe(() => this.updateView())
    );
  }

  private updateView(): void {
    const currentRole = this.roleService.currentRole;
    const isAllowed = this.roles.length === 0 || this.roles.includes(currentRole);

    if (isAllowed && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!isAllowed && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
