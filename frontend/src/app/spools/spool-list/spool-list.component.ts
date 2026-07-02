import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SearchService } from '../../services/search.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-spool-list',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent],
  templateUrl: './spool-list.component.html',
  styleUrl: './spool-list.component.css'
})
export class SpoolListComponent implements OnInit {
  spools: any[] = [];
  filteredSpools: any[] = [];

  constructor(private api: ApiService, private router: Router, private search: SearchService) {}

  ngOnInit(): void {
    this.loadSpools();
    this.search.query$.subscribe(query => this.applySearch(query));
  }

  loadSpools() {
    this.api.getSpools().subscribe(data => {
        this.spools = data;
        this.filteredSpools = data;
    });
  }

  applySearch(query: string) {
    this.filteredSpools = this.spools.filter(spool => spool.spoolNo.toLowerCase().includes(query));
  }

  onRowClick(s: any) {
    this.router.navigate(['/spools', s.id]);
  }
}
