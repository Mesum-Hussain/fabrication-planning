import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly sessionKey = 'fabrication-authenticated';

  login(username: string, password: string): boolean {
    const isValid = username === 'admin' && password === '12345';

    if (isValid) {
      localStorage.setItem(this.sessionKey, 'true');
    }

    return isValid;
  }

  logout() {
    localStorage.removeItem(this.sessionKey);
  }

  isAuthenticated(): boolean {
    return localStorage.getItem(this.sessionKey) === 'true';
  }
}
