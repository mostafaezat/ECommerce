import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { ApiService } from './core/services/api.service';
import { CategoryTree } from './core/models/interfaces';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <nav class="navbar">
      <div class="nav-brand"><a routerLink="/">ECommerce</a></div>
      <div class="nav-links">
        <a routerLink="/">Home</a>
        <a routerLink="/products">Products</a>
        <div class="dropdown" (mouseenter)="showCategories = true" (mouseleave)="showCategories = false">
          <a class="dropbtn">Categories ▾</a>
          <div class="dropdown-content" *ngIf="showCategories">
            <a routerLink="/products" (click)="showCategories = false">All Categories</a>
            <div *ngFor="let cat of categoryTree" class="dropdown-item">
              <a [routerLink]="'/products'" [queryParams]="{ categoryId: cat.id }" (click)="showCategories = false"
                 class="main-cat-link">{{ cat.name }}</a>
              <div *ngIf="cat.children && cat.children.length > 0" class="sub-links">
                <a *ngFor="let child of cat.children"
                   [routerLink]="'/products'"
                   [queryParams]="{ categoryId: child.id }"
                   (click)="showCategories = false">{{ child.name }}</a>
              </div>
            </div>
          </div>
        </div>
        <a routerLink="/cart" class="cart-link">
          Cart <span class="badge" *ngIf="cart.itemCount() > 0">{{ cart.itemCount() }}</span>
        </a>
        <ng-container *ngIf="auth.isLoggedIn()">
          <a routerLink="/orders">My Orders</a>
          <span class="user-email">{{ auth.userRole() }}</span>
          <button (click)="auth.logout()" class="btn-logout">Logout</button>
        </ng-container>
        <ng-container *ngIf="!auth.isLoggedIn()">
          <a routerLink="/login">Login</a>
          <a routerLink="/register">Register</a>
        </ng-container>
      </div>
    </nav>
    <div class="container">
      <router-outlet />
    </div>
  `,
  styles: [`
    .navbar { background: #2c3e50; color: white; padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
    .nav-brand a { color: white; text-decoration: none; font-size: 1.25rem; font-weight: bold; }
    .nav-links { display: flex; gap: 1rem; align-items: center; }
    .nav-links a { color: white; text-decoration: none; position: relative; }
    .nav-links a:hover { text-decoration: underline; }
    .cart-link { position: relative; }
    .badge { background: #e74c3c; color: white; border-radius: 50%; padding: 0.15rem 0.4rem; font-size: 0.75rem; position: absolute; top: -8px; right: -12px; }
    .user-email { color: #aaa; font-size: 0.85rem; }
    .btn-logout { background: #e74c3c; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
    .container { max-width: 1200px; margin: 0 auto; }

    /* Dropdown */
    .dropdown { position: relative; }
    .dropbtn { cursor: pointer; }
    .dropdown-content { position: absolute; top: 100%; left: 0; background: white; min-width: 220px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); border-radius: 4px; z-index: 1000; padding: 0.5rem 0; margin-top: 0.5rem; }
    .dropdown-item { border-bottom: 1px solid #f0f0f0; }
    .dropdown-item:last-child { border-bottom: none; }
    .main-cat-link { display: block; padding: 0.5rem 1rem; color: #333 !important; font-weight: 600; font-size: 0.9rem; }
    .main-cat-link:hover { background: #f8f9fa; text-decoration: none !important; }
    .sub-links { padding: 0 0 0.25rem 0.5rem; }
    .sub-links a { display: block; padding: 0.3rem 1rem; color: #666 !important; font-size: 0.85rem; }
    .sub-links a:hover { background: #f0f7ff; color: #007bff !important; text-decoration: none !important; }
    .dropdown-content > a:first-child { display: block; padding: 0.5rem 1rem; color: #333 !important; font-weight: 600; border-bottom: 1px solid #f0f0f0; }
    .dropdown-content > a:first-child:hover { background: #f8f9fa; text-decoration: none !important; }
  `]
})
export class App implements OnInit {
  showCategories = false;
  categoryTree: CategoryTree[] = [];

  constructor(
    public auth: AuthService,
    public cart: CartService,
    private api: ApiService
  ) {}

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.cart.getCart().subscribe();
    }
    this.loadCategories();
  }

  loadCategories() {
    this.api.get<CategoryTree[]>('categories/tree').subscribe({
      next: (data) => { this.categoryTree = data; },
      error: () => {}
    });
  }
}
