import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Product, CategoryTree, PaginatedList } from '../../core/models/interfaces';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="products-page">
      <!-- Filters Sidebar -->
      <aside class="filters">
        <h3>Filters</h3>

        <!-- Search -->
        <div class="filter-section">
          <label>Search</label>
          <input type="text" [(ngModel)]="search" (input)="onSearch()" placeholder="Search products..." class="form-control" />
        </div>

        <!-- Category filter -->
        <div class="filter-section">
          <label>Category</label>
          <select [(ngModel)]="selectedCategoryId" (change)="applyFilters()" class="form-control">
            <option [value]="0">All Categories</option>
            <ng-container *ngTemplateOutlet="catOptions; context: { cats: categoryTree, level: 0 }"></ng-container>
          </select>
        </div>

        <!-- Price Range -->
        <div class="filter-section">
          <label>Price Range</label>
          <div class="price-range">
            <input type="number" [(ngModel)]="minPrice" (change)="applyFilters()" placeholder="Min" class="form-control" />
            <span>—</span>
            <input type="number" [(ngModel)]="maxPrice" (change)="applyFilters()" placeholder="Max" class="form-control" />
          </div>
        </div>

        <!-- Sort -->
        <div class="filter-section">
          <label>Sort By</label>
          <select [(ngModel)]="sortBy" (change)="applyFilters()" class="form-control">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name</option>
          </select>
        </div>

        <button (click)="resetFilters()" class="btn btn-outline btn-block">Reset Filters</button>
      </aside>

      <!-- Product Grid -->
      <main class="products-content">
        <div class="results-header">
          <p *ngIf="!loading">{{ paginatedList?.totalCount || 0 }} product(s) found</p>
          <p *ngIf="loading">Loading...</p>
        </div>

        <div *ngIf="loading" class="loading-spinner">Loading products...</div>

        <div *ngIf="!loading && products.length === 0" class="empty-state">
          <h3>No products found</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>

        <div class="product-grid" *ngIf="!loading && products.length > 0">
          <div *ngFor="let p of products" class="product-card" [routerLink]="['/product', p.id]">
            <div class="card-image">
              <img [src]="p.imageUrl || 'https://via.placeholder.com/300x300?text=No+Image'" [alt]="p.name" />
            </div>
            <div class="card-body">
              <p class="card-category">{{ p.categoryName }}</p>
              <h4 class="card-title">{{ p.name }}</h4>
              <p class="card-price">{{ p.price | currency }}</p>
              <p class="card-stock" [class.out]="p.stockQuantity === 0">
                {{ p.stockQuantity > 0 ? 'In Stock' : 'Out of Stock' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination" *ngIf="paginatedList && paginatedList.totalPages > 1">
          <button (click)="goToPage(paginatedList.pageNumber - 1)" [disabled]="!paginatedList.hasPreviousPage" class="btn btn-outline">Previous</button>
          <span class="page-info">Page {{ paginatedList.pageNumber }} of {{ paginatedList.totalPages }}</span>
          <button (click)="goToPage(paginatedList.pageNumber + 1)" [disabled]="!paginatedList.hasNextPage" class="btn btn-outline">Next</button>
        </div>
      </main>
    </div>

    <ng-template #catOptions let-cats="cats" let-level="level">
      <ng-container *ngFor="let cat of cats">
        <option [value]="cat.id">{{ '  '.repeat(level) }}{{ cat.name }} ({{ cat.productCount }})</option>
        <ng-container *ngIf="cat.children && cat.children.length > 0">
          <ng-container *ngTemplateOutlet="catOptions; context: { cats: cat.children, level: level + 1 }"></ng-container>
        </ng-container>
      </ng-container>
    </ng-template>
  `,
  styles: [`
    .products-page { display: flex; gap: 2rem; padding: 2rem; max-width: 1200px; margin: 0 auto; }
    .filters { width: 260px; flex-shrink: 0; background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); align-self: flex-start; position: sticky; top: 2rem; }
    .filters h3 { margin-top: 0; margin-bottom: 1rem; }
    .filter-section { margin-bottom: 1.5rem; }
    .filter-section label { display: block; margin-bottom: 0.5rem; font-weight: 500; font-size: 0.9rem; color: #555; }
    .form-control { width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; font-size: 0.9rem; }
    .price-range { display: flex; align-items: center; gap: 0.5rem; }
    .price-range input { width: 100%; }
    .price-range span { color: #999; }
    .btn { padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; border: none; font-size: 0.9rem; }
    .btn-outline { border: 1px solid #007bff; color: #007bff; background: white; }
    .btn-block { width: 100%; }

    .products-content { flex: 1; min-width: 0; }
    .results-header { margin-bottom: 1rem; color: #666; font-size: 0.9rem; }

    .loading-spinner { text-align: center; padding: 3rem; color: #999; }
    .empty-state { text-align: center; padding: 3rem; background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .empty-state h3 { margin-bottom: 0.5rem; color: #555; }
    .empty-state p { color: #999; }

    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.5rem; }
    .product-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; }
    .product-card:hover { transform: translateY(-4px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .card-image { width: 100%; height: 200px; overflow: hidden; background: #f8f9fa; }
    .card-image img { width: 100%; height: 100%; object-fit: cover; }
    .card-body { padding: 1rem; }
    .card-category { font-size: 0.8rem; color: #999; margin: 0 0 0.25rem; }
    .card-title { margin: 0 0 0.5rem; font-size: 1rem; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .card-price { font-size: 1.25rem; font-weight: bold; color: #007bff; margin: 0 0 0.25rem; }
    .card-stock { font-size: 0.8rem; color: #28a745; margin: 0; }
    .card-stock.out { color: #dc3545; }

    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 2rem; padding: 1rem 0; }
    .page-info { color: #666; font-size: 0.9rem; }
    .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
    @media (max-width: 768px) { .products-page { flex-direction: column; } .filters { width: 100%; position: static; } .product-grid { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); } }
  `]
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  categoryTree: CategoryTree[] = [];
  paginatedList?: PaginatedList<Product>;
  loading = false;

  search = '';
  selectedCategoryId = 0;
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy = 'newest';
  pageNumber = 1;
  private searchTimeout: any;

  constructor(private api: ApiService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.loadCategoryTree();
    this.loadProducts();
  }

  loadCategoryTree() {
    this.api.get<CategoryTree[]>('categories/tree').subscribe({
      next: (data) => { this.categoryTree = data; },
      error: () => { this.categoryTree = []; }
    });
  }

  loadProducts() {
    this.loading = true;
    const params: any = { pageNumber: this.pageNumber, pageSize: 12, sortBy: this.sortBy };
    if (this.search) params.search = this.search;
    if (this.selectedCategoryId > 0) params.categoryId = this.selectedCategoryId;
    if (this.minPrice !== null) params.minPrice = this.minPrice;
    if (this.maxPrice !== null) params.maxPrice = this.maxPrice;

    this.api.get<PaginatedList<Product>>('products', params).subscribe({
      next: (data) => {
        this.products = data.items;
        this.paginatedList = data;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  onSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.pageNumber = 1;
      this.loadProducts();
    }, 400);
  }

  applyFilters() {
    this.pageNumber = 1;
    this.loadProducts();
  }

  resetFilters() {
    this.search = '';
    this.selectedCategoryId = 0;
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'newest';
    this.pageNumber = 1;
    this.loadProducts();
  }

  goToPage(page: number) {
    if (page < 1 || (this.paginatedList && page > this.paginatedList.totalPages)) return;
    this.pageNumber = page;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
