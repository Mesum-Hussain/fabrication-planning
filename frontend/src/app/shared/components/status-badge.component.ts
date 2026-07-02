import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [class]="'badge ' + getBadgeClass()">{{ status }}</span>
  `
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  getBadgeClass() {
    switch (this.status?.toLowerCase()) {
      case 'pending': return 'bg-warning text-dark';
      case 'batched': return 'bg-success';
      default: return 'bg-secondary';
    }
  }
}
