import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { SearchService } from './services/search.service';
import { filter } from 'rxjs';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'frontend';
  currentUrl = '/';
  showSearchModal = false;

  constructor(private router: Router, private search: SearchService, private auth: AuthService) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentUrl = event.urlAfterRedirects;
        this.search.clear();
        this.showSearchModal = false;
      });
  }

  onSearch(event: Event) {
    this.search.setQuery((event.target as HTMLInputElement).value);
  }

  submitSearch(event: Event) {
    event.preventDefault();
    this.closeSearchModal();
  }

  get canSearch() {
    return !this.isLoginPage && this.currentUrl !== '/';
  }

  get isLoginPage() {
    return this.currentUrl.startsWith('/login');
  }

  openSearchModal() {
    this.showSearchModal = true;
  }

  closeSearchModal() {
    this.showSearchModal = false;
  }

  logout() {
    this.auth.logout();
    this.search.clear();
    this.router.navigate(['/login']);
  }
}
