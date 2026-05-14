import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ProductDetail } from '../../core/models/interfaces';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="detail" *ngIf="product">
      <!-- Image Gallery -->
      <div class="detail-gallery">
        <div class="main-image">
          <img [src]="selectedImage || product.imageUrl || 'https://via.placeholder.com/500'" [alt]="product.name" />
        </div>
        <div class="thumbnails" *ngIf="allImages.length > 1">
          <div *ngFor="let img of allImages; let i = index"
               class="thumb"
               [class.active]="(selectedImage || product.imageUrl) === img"
               (click)="selectedImage = img">
            <img [src]="img" [alt]="product.name + ' ' + (i + 1)" />
          </div>
        </div>
      </div>

      <!-- Product Info -->
      <div class="detail-info">
        <h1>{{ product.name }}</h1>
        <p class="category">{{ product.categoryName }}</p>
        <p class="price">{{ product.price | currency }}</p>

        <div class="description">
          <h3>Description</h3>
          <p>{{ product.description || 'No description available.' }}</p>
        </div>

        <p class="stock" [class.out]="product.stockQuantity === 0">
          {{ product.stockQuantity > 0 ? 'In Stock (' + product.stockQuantity + ' available)' : 'Out of Stock' }}
        </p>

        <div class="qty" *ngIf="product.stockQuantity > 0">
          <label>Quantity:</label>
          <input type="number" [(ngModel)]="quantity" min="1" [max]="product.stockQuantity" />
        </div>

        <div class="actions">
          <button *ngIf="auth.isLoggedIn() && product.stockQuantity > 0" (click)="addToCart()" class="btn btn-primary">
            Add to Cart
          </button>
          <a routerLink="/products" class="btn btn-outline">Back to Products</a>
        </div>
      </div>
    </div>

    <div class="not-found" *ngIf="!product && !loading">
      <h2>Product not found</h2>
      <a routerLink="/products" class="btn btn-outline">Back to Products</a>
    </div>
  `,
  styles: [`
    .detail { display: flex; gap: 3rem; padding: 2rem; max-width: 1100px; margin: 0 auto; }
    .detail-gallery { flex: 1; }
    .main-image { width: 100%; height: 400px; background: #f8f9fa; border-radius: 8px; overflow: hidden; margin-bottom: 1rem; }
    .main-image img { width: 100%; height: 100%; object-fit: contain; }
    .thumbnails { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .thumb { width: 70px; height: 70px; border: 2px solid transparent; border-radius: 4px; overflow: hidden; cursor: pointer; background: #f8f9fa; }
    .thumb.active { border-color: #007bff; }
    .thumb img { width: 100%; height: 100%; object-fit: cover; }
    .detail-info { flex: 1; }
    .detail-info h1 { margin: 0 0 0.5rem; font-size: 1.75rem; }
    .price { font-size: 2rem; font-weight: bold; color: #007bff; margin: 0.5rem 0; }
    .category { color: #666; font-size: 0.9rem; }
    .description { margin: 1.5rem 0; }
    .description h3 { margin-bottom: 0.5rem; font-size: 1.1rem; }
    .description p { color: #333; line-height: 1.7; }
    .stock { font-weight: 500; color: #28a745; margin: 1rem 0; }
    .stock.out { color: #dc3545; }
    .qty { margin: 1rem 0; display: flex; align-items: center; gap: 0.5rem; }
    .qty input { width: 80px; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; }
    .actions { display: flex; gap: 1rem; margin-top: 1.5rem; }
    .btn { padding: 0.75rem 1.5rem; border-radius: 4px; text-decoration: none; cursor: pointer; border: none; display: inline-block; }
    .btn-primary { background: #007bff; color: white; }
    .btn-primary:hover { background: #0056b3; }
    .btn-outline { border: 1px solid #007bff; color: #007bff; background: white; }
    .btn-outline:hover { background: #f0f7ff; }
    .not-found { text-align: center; padding: 4rem; }
    @media (max-width: 768px) { .detail { flex-direction: column; } .main-image { height: 300px; } }
  `]
})
export class ProductDetailComponent implements OnInit {
  product?: ProductDetail;
  loading = true;
  quantity = 1;
  selectedImage?: string;

  get allImages(): string[] {
    return this.product?.images || [];
  }

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    public auth: AuthService,
    private cart: CartService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.api.getById<ProductDetail>('products/' + id + '/details', 0).subscribe({
        next: (p) => {
          this.product = p;
          this.loading = false;
          if (p.imageUrl && !this.selectedImage) {
            this.selectedImage = p.imageUrl;
          }
        },
        error: () => { this.loading = false; }
      });
    } else {
      this.loading = false;
    }
  }

  addToCart() {
    if (this.product) this.cart.addToCart(this.product.id, this.quantity).subscribe();
  }
}
