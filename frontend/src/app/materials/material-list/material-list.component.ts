import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { SearchService } from '../../services/search.service';

@Component({
  selector: 'app-material-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './material-list.component.html',
  styleUrl: './material-list.component.css'
})
export class MaterialListComponent implements OnInit {
  materials: any[] = [];
  filteredMaterials: any[] = [];
  showModal = false;
  editingMaterial: any = null;
  form = { description: '', quantity: 1 };

  constructor(private api: ApiService, private search: SearchService) {}

  ngOnInit(): void {
    this.loadMaterials();
    this.search.query$.subscribe(query => this.applySearch(query));
  }

  loadMaterials() {
    this.api.getMaterials().subscribe(data => {
      this.materials = data;
      this.filteredMaterials = data;
    });
  }

  applySearch(query: string) {
    this.filteredMaterials = this.materials.filter(material => material.code.toLowerCase().includes(query));
  }

  openNewMaterial() {
    this.editingMaterial = null;
    this.form = { description: '', quantity: 1 };
    this.showModal = true;
  }

  openUpdateMaterial(material: any) {
    this.editingMaterial = material;
    this.form = { description: material.description, quantity: material.quantity };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  increase() {
    this.form.quantity = Number(this.form.quantity || 0) + 1;
  }

  decrease() {
    this.form.quantity = Math.max(0, Number(this.form.quantity || 0) - 1);
  }

  submitMaterial() {
    if (!this.form.description.trim()) {
      alert('Please enter a material description.');
      return;
    }

    const request = this.editingMaterial
      ? this.api.updateMaterial(this.editingMaterial.id, this.form)
      : this.api.createMaterial(this.form);

    request.subscribe(() => {
      this.closeModal();
      this.loadMaterials();
    });
  }

  deleteMaterial(material: any) {
    this.api.deleteMaterial(material.id).subscribe(() => this.loadMaterials());
  }
}
