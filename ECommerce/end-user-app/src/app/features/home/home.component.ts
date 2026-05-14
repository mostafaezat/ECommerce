import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Product, Category, PaginatedList } from '../../core/models/interfaces';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="home">
      <div class="hero">
        <h1>Welcome to ECommerce</h1>
        <p>Discover amazing products at great prices</p>
      </div>
      
      <div class="filters">
        <input type="text" [(ngModel)]="search" placeholder="Search products..." (input)="loadProducts()" class="search-input" />
        <select [(ngModel)]="selectedCategory" (change)="loadProducts()" class="filter-select">
          <option value="">All Categories</option>
          <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</option>
        </select>
        <select [(ngModel)]="sortBy" (change)="loadProducts()" class="filter-select">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div class="products-grid">
        <div *ngFor="let product of products" class="product-card">
          <div class="product-image">
            <img [src]="product.imageUrl || 'https://via.placeholder.com/200'" [alt]="product.name" />
          </div>
          <div class="product-info">
            <h3>{{ product.name }}</h3>
            <p class="category">{{ product.categoryName }}</p>
            <p class="price">{{ product.price | currency }}</p>
            <p *ngIf="product.stockQuantity <= 5" class="low-stock">Only {{ product.stockQuantity }} left!</p>
            <div class="actions">
              <a [routerLink]="['/product', product.id]" class="btn btn-outline">Details</a>
              <button *ngIf="auth.isLoggedIn()" (click)="addToCart(product.id)" class="btn btn-primary">Add to Cart</button>
            </div>
          </div>
        </div>
      </div>

      <div class="pagination" *ngIf="totalPages > 1">
        <button (click)="changePage(page - 1)" [disabled]="page === 1">Previous</button>
        <span>Page {{ page }} of {{ totalPages }}</span>
        <button (click)="changePage(page + 1)" [disabled]="page === totalPages">Next</button>
      </div>
    </div>
  `,
  styles: [`
    .hero { text-align: center; padding: 3rem 1rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; margin-bottom: 2rem; }
    .hero h1 { margin: 0 0 0.5rem; font-size: 2.5rem; }
    .filters { display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .search-input { flex: 1; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; min-width: 200px; }
    .filter-select { padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; }
    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem; }
    .product-card { border: 1px solid #eee; border-radius: 8px; overflow: hidden; transition: box-shadow 0.3s; background: white; }
    .product-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .product-image { height: 200px; overflow: hidden; }
    .product-image img { width: 100%; height: 100%; object-fit: cover; }
    .product-info { padding: 1rem; }
    .product-info h3 { margin: 0 0 0.25rem; }
    .category { color: #666; font-size: 0.85rem; margin: 0 0 0.5rem; }
    .price { font-size: 1.25rem; font-weight: bold; color: #007bff; margin: 0 0 0.5rem; }
    .low-stock { color: #e74c3c; font-size: 0.85rem; }
    .actions { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
    .btn { padding: 0.5rem 1rem; border-radius: 4px; text-decoration: none; font-size: 0.9rem; cursor: pointer; border: none; }
    .btn-primary { background: #007bff; color: white; }
    .btn-outline { border: 1px solid #007bff; color: #007bff; background: white; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 2rem; }
    .pagination button { padding: 0.5rem 1rem; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
  `]
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  search = '';
  selectedCategory = '';
  sortBy = 'newest';
  page = 1;
  totalPages = 1;
  pageSize = 12;

  constructor(public api: ApiService, public cart: CartService, public auth: AuthService) {}

  ngOnInit() {
    this.loadProducts();
    this.api.get<Category[]>('categories').subscribe(r => this.categories = r);
  }

  loadProducts() {
    this.api.get<PaginatedList<Product>>('products', {
      pageNumber: this.page, pageSize: this.pageSize,
      search: this.search || null, categoryId: this.selectedCategory || null,
      sortBy: this.sortBy
    }).subscribe(r => { this.products = r.items; this.totalPages = r.totalPages; });
  }

  changePage(p: number) { this.page = p; this.loadProducts(); }

  addToCart(productId: number) {
    this.cart.addToCart(productId).subscribe();
  }
}
