import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { AuthResponse } from '../models/interfaces';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'user_token';
  private userKey = 'user_data';

  isLoggedIn = signal(false);
  userRole = signal<string>('');

  constructor(private api: ApiService, private router: Router) {
    this.checkAuth();
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('auth/login', { email, password }).pipe(
      tap(response => {
        if (response.succeeded) {
          localStorage.setItem(this.tokenKey, response.token);
          localStorage.setItem(this.userKey, JSON.stringify({ userId: response.userId, email: response.email, role: response.role }));
          this.isLoggedIn.set(true);
          this.userRole.set(response.role);
        }
      })
    );
  }

  register(email: string, password: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('auth/register', { email, password });
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.isLoggedIn.set(false);
    this.userRole.set('');
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUserId(): string | null {
    const data = localStorage.getItem(this.userKey);
    return data ? JSON.parse(data).userId : null;
  }

  private checkAuth(): void {
    const token = this.getToken();
    const userData = localStorage.getItem(this.userKey);
    if (token && userData) {
      this.isLoggedIn.set(true);
      const user = JSON.parse(userData);
      this.userRole.set(user.role);
    }
  }
}
