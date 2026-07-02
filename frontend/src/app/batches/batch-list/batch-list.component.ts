import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SearchService } from '../../services/search.service';

@Component({
  selector: 'app-batch-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './batch-list.component.html',
  styleUrl: './batch-list.component.css'
})
export class BatchListComponent implements OnInit {
  batches: any[] = [];
  filteredBatches: any[] = [];

  constructor(private api: ApiService, private router: Router, private search: SearchService) {}

  ngOnInit(): void {
    this.loadBatches();
    this.search.query$.subscribe(query => this.applySearch(query));
  }

  loadBatches() {
    this.api.getBatches().subscribe(data => {
      this.batches = data;
      this.filteredBatches = data;
    });
  }

  applySearch(query: string) {
    this.filteredBatches = this.batches.filter(batch => batch.batchNo.toLowerCase().includes(query));
  }

  generateBatch() {
    this.api.generateBatch().subscribe({
      next: () => this.loadBatches(),
      error: () => alert('No pending spools have enough material for a new batch.')
    });
  }

  onRowClick(batch: any) {
    this.router.navigate(['/batches', batch.id]);
  }
}
