import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button [type]="type" [class]="'btn btn-' + style" (click)="onClick.emit()">
      {{ label }}
    </button>
  `
})
export class ButtonComponent {
  @Input() label: string = 'Button';
  @Input() style: string = 'primary';
  @Input() type: string = 'button';
  @Output() onClick = new EventEmitter<void>();
}
