import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SearchService } from '../../services/search.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-spool-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h2 class="h3 mb-1">{{ spool?.spoolNo }}</h2>
        <p class="mb-0">
          <a [routerLink]="['/isos', spool?.iso?.id]">{{ spool?.iso?.isoNo }}</a>
          <span class="mx-2">|</span>
          <app-status-badge [status]="spool?.status"></app-status-badge>
        </p>
      </div>
      <button *ngIf="spool && !isBatched" class="btn btn-primary mobile-fab-source" (click)="openModal()">Add Material</button>
    </div>

    <div class="card shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Material Number</th>
              <th>Description</th>
              <th>Quantity</th>
              <th *ngIf="!isBatched" class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of filteredMaterials">
              <td class="fw-semibold">{{ row.material.code }}</td>
              <td>{{ row.material.description }}</td>
              <td>{{ row.qtyRequired }}</td>
              <td *ngIf="!isBatched" class="text-end">
                <button class="btn btn-sm btn-outline-danger" (click)="deleteMaterial(row)">Delete</button>
              </td>
            </tr>
            <tr *ngIf="filteredMaterials.length === 0">
              <td [attr.colspan]="isBatched ? 3 : 4" class="text-center text-muted py-4">No materials found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div *ngIf="showModal" class="modal-backdrop-custom" (click)="closeModal()">
      <div class="modal-dialog" (click)="$event.stopPropagation()">
        <div class="modal-content">
          <div class="modal-body">
            <div class="modal-card">
              <h5 class="modal-card-title">Materials</h5>
              <form id="spool-materials-form" (ngSubmit)="submitMaterials()">
                <div *ngFor="let item of selectedMaterials; let i = index" class="modal-entry-card">
                  <div class="d-flex gap-2 align-items-center modal-entry-fields">
                    <select class="form-select" [(ngModel)]="item.materialId" name="material-{{ i }}">
                      <option [ngValue]="null">Select Material</option>
                      <option *ngFor="let material of stockMaterials" [ngValue]="material.id" [disabled]="isMaterialSelected(material.id, i)">
                        {{ material.code }} - {{ material.description }}
                      </option>
                    </select>
                    <div class="modal-entry-controls">
                      <div class="input-group material-counter">
                        <button type="button" class="btn btn-outline-secondary" (click)="decrease(item)">-</button>
                        <input class="form-control text-center" type="number" min="1" [(ngModel)]="item.quantity" name="quantity-{{ i }}">
                        <button type="button" class="btn btn-outline-secondary" (click)="increase(item)">+</button>
                      </div>
                      <button type="button" class="btn btn-outline-danger" (click)="removeMaterialField(i)">del</button>
                    </div>
                  </div>
                </div>
                <button type="button" class="btn btn-sm btn-outline-primary mt-2" (click)="addMaterialField()">Add another material</button>
              </form>
              <div class="modal-card-actions">
                <button type="button" class="btn btn-secondary modal-close-action" (click)="closeModal()">Close</button>
                <button type="submit" form="spool-materials-form" class="btn btn-primary">Submit</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SpoolDetailsComponent implements OnInit {
  spool: any;
  spoolMaterials: any[] = [];
  filteredMaterials: any[] = [];
  stockMaterials: any[] = [];
  selectedMaterials: { materialId: number | null, quantity: number }[] = [];
  showModal = false;
  spoolId = 0;

  constructor(private route: ActivatedRoute, private router: Router, private api: ApiService, private search: SearchService) {}

  ngOnInit(): void {
    this.spoolId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadSpool();
    this.api.getMaterials().subscribe(data => this.stockMaterials = data);
    this.search.query$.subscribe(query => this.applySearch(query));
  }

  loadSpool() {
    this.api.getSpoolById(this.spoolId).subscribe(data => this.spool = data);
    this.api.getSpoolMaterials(this.spoolId).subscribe(data => {
      this.spoolMaterials = data;
      this.applySearch('');
    });
  }

  applySearch(query: string) {
    this.filteredMaterials = this.spoolMaterials.filter(row => row.material.code.toLowerCase().includes(query));
  }

  openModal() {
    this.selectedMaterials = [{ materialId: null, quantity: 1 }];
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  addMaterialField() {
    this.selectedMaterials.push({ materialId: null, quantity: 1 });
  }

  removeMaterialField(index: number) {
    if (this.selectedMaterials.length > 1) {
      this.selectedMaterials.splice(index, 1);
    }
  }

  increase(item: { quantity: number }) {
    item.quantity = Number(item.quantity || 0) + 1;
  }

  decrease(item: { quantity: number }) {
    item.quantity = Math.max(1, Number(item.quantity || 1) - 1);
  }

  isMaterialSelected(materialId: number, currentIndex: number): boolean {
    return this.selectedMaterials.some((item, index) => index !== currentIndex && item.materialId === materialId);
  }

  submitMaterials() {
    if (this.selectedMaterials.some(item => !item.materialId || item.quantity < 1)) {
      alert('Please select materials and enter a quantity of at least 1.');
      return;
    }

    this.api.createSpoolMaterial(this.spoolId, this.selectedMaterials).subscribe(() => {
      this.closeModal();
      this.loadSpool();
    });
  }

  deleteMaterial(row: any) {
    this.api.deleteSpoolMaterial(row.id).subscribe(() => {
      if (this.spoolMaterials.length === 1) {
        this.router.navigate(['/spools']);
      } else {
        this.loadSpool();
      }
    });
  }

  get isBatched() {
    return this.spool?.status?.toLowerCase() === 'batched';
  }
}
