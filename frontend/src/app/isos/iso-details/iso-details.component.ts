import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { SearchService } from '../../services/search.service';

@Component({
  selector: 'app-iso-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h2 class="h3 mb-1">{{ iso?.isoNo }}</h2>
        <p *ngIf="isNew" class="text-muted mb-0">This ISO will be saved only after a spool is added.</p>
      </div>
      <button class="btn btn-primary mobile-fab-source" (click)="openSpoolModal()">Add Spool</button>
    </div>

    <div class="card shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Spool Number</th>
              <th>Status</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let spool of filteredSpools" class="clickable-row" (click)="openSpool(spool)">
              <td class="fw-semibold">{{ spool.spoolNo }}</td>
              <td>
                <span class="badge" [ngClass]="isBatched(spool) ? 'bg-success' : 'bg-warning text-dark'">
                  {{ spool.status }}
                </span>
              </td>
              <td class="text-end">
                <button *ngIf="!isBatched(spool)" class="btn btn-sm btn-outline-primary me-2" (click)="openEditSpoolModal(spool); $event.stopPropagation()">Edit</button>
                <button *ngIf="!isBatched(spool)" class="btn btn-sm btn-outline-danger" (click)="deleteSpool(spool); $event.stopPropagation()">Delete</button>
              </td>
            </tr>
            <tr *ngIf="filteredSpools.length === 0">
              <td colspan="3" class="text-center text-muted py-4">No spools found.</td>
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
              <h5 class="modal-card-title">Spool Materials</h5>
              <form id="iso-spool-form" (ngSubmit)="submitSpoolForm()">
                <div *ngFor="let item of selectedMaterials; let i = index" class="modal-entry-card">
                  <div class="d-flex gap-2 align-items-center modal-entry-fields">
                    <select class="form-select" [(ngModel)]="item.materialId" name="material-{{ i }}">
                      <option [ngValue]="null">Select Material</option>
                      <option *ngFor="let material of materials" [ngValue]="material.id" [disabled]="isMaterialSelected(material.id, i)">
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
                <button type="submit" form="iso-spool-form" class="btn btn-primary">Submit</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class IsoDetailsComponent implements OnInit {
  iso: any;
  spools: any[] = [];
  filteredSpools: any[] = [];
  materials: any[] = [];
  selectedMaterials: { materialId: number | null, quantity: number }[] = [];
  isNew = false;
  showModal = false;
  editingSpool: any = null;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private router: Router,
    private search: SearchService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.isNew = id === 'new';

    if (this.isNew) {
      this.iso = { isoNo: history.state.isoNo || 'New ISO' };
    } else {
      this.loadIso(Number(id));
    }

    this.api.getMaterials().subscribe(materials => this.materials = materials);
    this.search.query$.subscribe(query => this.applySearch(query));
  }

  loadIso(id: number) {
    this.api.getIsoById(id).subscribe(iso => this.iso = iso);
    this.api.getSpools().subscribe(spools => {
      this.spools = spools.filter(spool => spool.iso?.id === id);
      this.applySearch('');
    });
  }

  applySearch(query: string) {
    this.filteredSpools = this.spools.filter(spool => spool.spoolNo.toLowerCase().includes(query));
  }

  openSpoolModal() {
    this.editingSpool = null;
    this.selectedMaterials = [{ materialId: null, quantity: 1 }];
    this.showModal = true;
  }

  openEditSpoolModal(spool: any) {
    this.editingSpool = spool;
    this.api.getSpoolMaterials(spool.id).subscribe(rows => {
      this.selectedMaterials = rows.map(row => ({ materialId: row.material.id, quantity: row.qtyRequired }));
      this.showModal = true;
    });
  }

  closeModal() {
    this.showModal = false;
    this.editingSpool = null;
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

  submitSpoolForm() {
    if (this.selectedMaterials.some(item => !item.materialId || item.quantity < 1)) {
      alert('Please select materials and enter a quantity of at least 1.');
      return;
    }

    if (this.editingSpool) {
      this.replaceSpoolMaterials(this.editingSpool);
      return;
    }

    const spoolData = {
      isoId: this.isNew ? null : this.iso.id,
      materials: this.selectedMaterials
    };

    this.api.createSpool(spoolData).subscribe(spool => {
      this.closeModal();
      if (this.isNew) {
        this.router.navigate(['/isos', spool.iso.id]);
      } else {
        this.loadIso(this.iso.id);
      }
    });
  }

  replaceSpoolMaterials(spool: any) {
    this.api.getSpoolMaterials(spool.id).subscribe(rows => {
      const deletes = rows.length ? forkJoin(rows.map(row => this.api.deleteSpoolMaterial(row.id))) : of([]);
      deletes.subscribe(() => {
        this.api.createSpoolMaterial(spool.id, this.selectedMaterials).subscribe(() => {
          this.closeModal();
          this.loadIso(this.iso.id);
        });
      });
    });
  }

  deleteSpool(spool: any) {
    this.api.deleteSpool(spool.id).subscribe(() => {
      if (this.spools.length === 1) {
        this.router.navigate(['/isos']);
      } else {
        this.loadIso(this.iso.id);
      }
    });
  }

  openSpool(spool: any) {
    this.router.navigate(['/spools', spool.id]);
  }

  isBatched(spool: any) {
    return spool.status?.toLowerCase() === 'batched';
  }
}
