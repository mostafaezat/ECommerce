import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard">
      <h1>Admin Dashboard</h1>
      <div class="stats-grid">
        <div class="stat-card">
          <h3>Products</h3>
          <p class="stat">{{ stats.products }}</p>
          <a routerLink="/products">Manage →</a>
        </div>
        <div class="stat-card">
          <h3>Categories</h3>
          <p class="stat">{{ stats.categories }}</p>
          <a routerLink="/categories">Manage →</a>
        </div>
        <div class="stat-card">
          <h3>Orders</h3>
          <p class="stat">{{ stats.orders }}</p>
          <a routerLink="/orders">Manage →</a>
        </div>
        <div class="stat-card">
          <h3>Coupons</h3>
          <p class="stat">{{ stats.coupons }}</p>
          <a routerLink="/coupons">Manage →</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 2rem; }
    h1 { margin-bottom: 2rem; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; }
    .stat-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .stat-card h3 { margin: 0 0 0.5rem; color: #666; }
    .stat { font-size: 2rem; font-weight: bold; color: #333; margin: 0 0 0.5rem; }
    .stat-card a { color: #007bff; text-decoration: none; }
  `]
})
export class DashboardComponent implements OnInit {
  stats = { products: 0, categories: 0, orders: 0, coupons: 0 };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<any>('products?pageSize=1').subscribe(r => this.stats.products = r.totalCount);
    this.api.get<any[]>('categories').subscribe(r => this.stats.categories = r.length);
    this.api.get<any[]>('orders?isAdmin=true').subscribe(r => this.stats.orders = r.length);
    this.api.get<any[]>('coupons').subscribe(r => this.stats.coupons = r.length);
  }
}
