import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <table class="table table-striped">
      <thead>
        <tr>
          <th *ngFor="let col of columns">{{ col.header }}</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let row of data" (click)="rowClick.emit(row)" style="cursor: pointer;">
          <td *ngFor="let col of columns">{{ row[col.field] }}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary" (click)="$event.stopPropagation(); edit.emit(row)">Edit</button>
            <button class="btn btn-sm btn-outline-danger" (click)="$event.stopPropagation(); delete.emit(row)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  `
})
export class DataTableComponent {
  @Input() columns: { header: string, field: string }[] = [];
  @Input() data: any[] = [];
  @Output() edit = new EventEmitter<any>();
  @Output() delete = new EventEmitter<any>();
  @Output() rowClick = new EventEmitter<any>();
}
