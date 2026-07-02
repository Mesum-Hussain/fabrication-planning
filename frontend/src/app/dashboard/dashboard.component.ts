import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  metrics = [
    { title: 'ISOs', value: 0 },
    { title: 'Spools', value: 0 },
    { title: 'Batched', value: 0 },
    { title: 'Pending', value: 0 },
    { title: 'Batches', value: 0 }
  ];

  isos: any[] = [];
  spools: any[] = [];
  batches: any[] = [];
  materials: any[] = [];
  recentBatches: any[] = [];
  pendingSpools: any[] = [];
  lowStockMaterials: any[] = [];
  batchedPercent = 0;
  totalMaterialStock = 0;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    forkJoin({
      isos: this.apiService.getIsos(),
      spools: this.apiService.getSpools(),
      batches: this.apiService.getBatches(),
      materials: this.apiService.getMaterials()
    }).subscribe(data => {
      this.isos = data.isos;
      this.spools = data.spools;
      this.batches = data.batches;
      this.materials = data.materials;

      const pending = this.spools.filter(s => this.isPending(s));
      const batched = this.spools.filter(s => this.statusKey(s.status) === 'batched');
      this.totalMaterialStock = this.materials.reduce((acc, m) => acc + Number(m.quantity || 0), 0);

      this.metrics[0].value = this.isos.length;
      this.metrics[1].value = this.spools.length;
      this.metrics[2].value = batched.length;
      this.metrics[3].value = pending.length;
      this.metrics[4].value = this.batches.length;

      this.batchedPercent = this.spools.length ? Math.round((batched.length / this.spools.length) * 100) : 0;
      this.recentBatches = [...this.batches].slice(-3).reverse();
      this.pendingSpools = pending.slice(0, 4);
      this.lowStockMaterials = [...this.materials]
        .sort((a, b) => Number(a.quantity || 0) - Number(b.quantity || 0))
        .slice(0, 4);
    });
  }

  private statusKey(status: string): string {
    return (status || 'unknown').trim().toLowerCase();
  }

  isPending(spool: any): boolean {
    const status = this.statusKey(spool.status);
    return status === 'pending' || status === 'pending material';
  }
}
