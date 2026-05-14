import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <nav class="navbar" *ngIf="auth.isLoggedIn()">
      <div class="nav-brand">ECommerce Admin</div>
      <div class="nav-links">
        <a routerLink="/">Dashboard</a>
        <a routerLink="/products">Products</a>
        <a routerLink="/categories">Categories</a>
        <a routerLink="/orders">Orders</a>
        <a routerLink="/coupons">Coupons</a>
        <button (click)="auth.logout()" class="btn-logout">Logout</button>
      </div>
    </nav>
    <div class="container">
      <router-outlet />
    </div>
  `,
  styles: [`
    .navbar { background: #2c3e50; color: white; padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
    .nav-brand { font-size: 1.25rem; font-weight: bold; }
    .nav-links { display: flex; gap: 1rem; align-items: center; }
    .nav-links a { color: white; text-decoration: none; }
    .nav-links a:hover { text-decoration: underline; }
    .btn-logout { background: #e74c3c; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
    .container { max-width: 1200px; margin: 0 auto; padding: 1rem; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  `]
})
export class App {
  constructor(public auth: AuthService) {}
}
