import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private querySource = new BehaviorSubject<string>('');
  query$ = this.querySource.asObservable();

  setQuery(query: string) {
    this.querySource.next(query.trim().toLowerCase());
  }

  clear() {
    this.querySource.next('');
  }
}
