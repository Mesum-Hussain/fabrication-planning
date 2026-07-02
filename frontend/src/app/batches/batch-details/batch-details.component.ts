import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SearchService } from '../../services/search.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-batch-details',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h2 class="h3 mb-1">{{ batch?.batchNo }}</h2>
        <p class="text-muted mb-0">{{ batch?.createdDate | date:'medium' }}</p>
      </div>
    </div>

    <div class="card shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Spool Number</th>
              <th>ISO</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of filteredSpools" (click)="openSpool(row.spool)" class="clickable-row">
              <td class="fw-semibold">{{ row.spool.spoolNo }}</td>
              <td>{{ row.spool.iso?.isoNo }}</td>
              <td><app-status-badge [status]="row.spool.status"></app-status-badge></td>
            </tr>
            <tr *ngIf="filteredSpools.length === 0">
              <td colspan="3" class="text-center text-muted py-4">No spools found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class BatchDetailsComponent implements OnInit {
  batch: any;
  batchSpools: any[] = [];
  filteredSpools: any[] = [];
  batchId = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private search: SearchService
  ) {}

  ngOnInit(): void {
    this.batchId = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getBatchById(this.batchId).subscribe(batch => this.batch = batch);
    this.api.getBatchSpools(this.batchId).subscribe(rows => {
      this.batchSpools = rows;
      this.filteredSpools = rows;
    });
    this.search.query$.subscribe(query => this.applySearch(query));
  }

  applySearch(query: string) {
    this.filteredSpools = this.batchSpools.filter(row => row.spool.spoolNo.toLowerCase().includes(query));
  }

  openSpool(spool: any) {
    this.router.navigate(['/spools', spool.id]);
  }
}
