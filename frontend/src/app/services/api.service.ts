import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Materials
  getMaterials(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/materials`); }
  createMaterial(data: any): Observable<any> { return this.http.post(`${this.baseUrl}/materials`, data); }
  updateMaterial(id: number, data: any): Observable<any> { return this.http.put(`${this.baseUrl}/materials/${id}`, data); }
  deleteMaterial(id: number): Observable<any> { return this.http.delete(`${this.baseUrl}/materials/${id}`); }

  // ISOs
  getIsos(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/isos`); }
  getIsoById(id: number): Observable<any> { return this.http.get(`${this.baseUrl}/isos/${id}`); }
  getNextIsoNumber(): Observable<string> { return this.http.get(`${this.baseUrl}/isos/next-number`, { responseType: 'text' }); }
  createIso(data: any): Observable<any> { return this.http.post(`${this.baseUrl}/isos`, data); }
  updateIso(id: number, data: any): Observable<any> { return this.http.put(`${this.baseUrl}/isos/${id}`, data); }
  deleteIso(id: number): Observable<any> { return this.http.delete(`${this.baseUrl}/isos/${id}`); }

  // Spools
  getSpools(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/spools`); }
  getSpoolById(id: number): Observable<any> { return this.http.get(`${this.baseUrl}/spools/${id}`); }
  createSpool(data: any): Observable<any> { return this.http.post(`${this.baseUrl}/spools`, data); }
  updateSpool(id: number, data: any): Observable<any> { return this.http.put(`${this.baseUrl}/spools/${id}`, data); }
  deleteSpool(id: number): Observable<any> { return this.http.delete(`${this.baseUrl}/spools/${id}`); }

  // Spool Materials
  getSpoolMaterials(spoolId: number): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/spools/${spoolId}/materials`); }
  createSpoolMaterial(spoolId: number, data: any[]): Observable<any> { return this.http.post(`${this.baseUrl}/spools/${spoolId}/materials`, data); }
  deleteSpoolMaterial(id: number): Observable<any> { return this.http.delete(`${this.baseUrl}/spools/materials/${id}`); }


  // Batches
  getBatches(): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/batches`); }
  getBatchById(id: number): Observable<any> { return this.http.get(`${this.baseUrl}/batches/${id}`); }
  getBatchSpools(batchId: number): Observable<any[]> { return this.http.get<any[]>(`${this.baseUrl}/batches/${batchId}/spools`); }
  generateBatch(): Observable<any> { return this.http.post(`${this.baseUrl}/batches/generate`, {}); }
}
