import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SearchService } from '../../services/search.service';

@Component({
  selector: 'app-iso-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './iso-list.component.html',
  styleUrl: './iso-list.component.css'
})
export class IsoListComponent implements OnInit {
  isos: any[] = [];
  spools: any[] = [];
  filteredIsos: any[] = [];

  constructor(private api: ApiService, private router: Router, private search: SearchService) {}

  ngOnInit(): void {
    this.loadIsos();
    this.search.query$.subscribe(query => this.applySearch(query));
  }

  loadIsos() {
    this.api.getIsos().subscribe((data: any[]) => {
        this.isos = data;
        this.filteredIsos = data;
    });
    this.api.getSpools().subscribe(data => this.spools = data);
  }

  applySearch(query: string) {
    this.filteredIsos = this.isos.filter(iso => iso.isoNo.toLowerCase().includes(query));
  }

  addIso() {
    this.api.getNextIsoNumber().subscribe((no) => {
        this.router.navigate(['/isos', 'new'], { state: { isoNo: no } });
    });
  }

  onRowClick(iso: any) {
    this.router.navigate(['/isos', iso.id]);
  }

  canDeleteIso(iso: any) {
    return this.spools
      .filter(spool => spool.iso?.id === iso.id)
      .every(spool => spool.status?.toLowerCase() === 'pending');
  }

  deleteIso(event: Event, iso: any) {
    event.stopPropagation();
    this.api.deleteIso(iso.id).subscribe({
      next: () => this.loadIsos(),
      error: () => alert('This ISO cannot be deleted because it has a batched spool.')
    });
  }
}
