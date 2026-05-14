import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="checkout">
      <h1>Checkout</h1>
      <div *ngIf="!cartService.cart() || cartService.cart()!.items.length === 0" class="empty">
        <p>Your cart is empty</p>
        <a routerLink="/">Continue Shopping</a>
      </div>
      <div *ngIf="cartService.cart() && cartService.cart()!.items.length > 0" class="checkout-content">
        <div class="order-summary">
          <h2>Order Summary</h2>
          <div *ngFor="let item of cartService.cart()!.items" class="summary-item">
            <span>{{ item.productName }} x {{ item.quantity }}</span>
            <span>{{ item.totalPrice | currency }}</span>
          </div>
          <div class="coupon-section">
            <input type="text" [(ngModel)]="couponCode" placeholder="Coupon code" class="form-control" />
            <button (click)="applyCoupon()" class="btn btn-outline">Apply</button>
            <p *ngIf="discount" class="discount">Discount: -{{ discount | currency }}</p>
            <p *ngIf="couponError" class="error">{{ couponError }}</p>
          </div>
          <div class="total-line">
            <strong>Total: {{ (cartService.cart()!.total - (discount || 0)) | currency }}</strong>
          </div>
        </div>
        <div class="shipping-form">
          <h2>Shipping Address</h2>
          <div class="form-group">
            <label>Address</label>
            <textarea [(ngModel)]="address" class="form-control" rows="3" required></textarea>
          </div>
          <button (click)="placeOrder()" class="btn btn-primary btn-lg" [disabled]="loading || !address">
            {{ loading ? 'Processing...' : 'Place Order' }}
          </button>
          <p *ngIf="error" class="error">{{ error }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .checkout { max-width: 900px; margin: 0 auto; padding: 2rem; }
    .checkout-content { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
    h1 { margin-bottom: 2rem; }
    .empty { text-align: center; padding: 3rem; }
    .summary-item { display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee; }
    .coupon-section { display: flex; gap: 0.5rem; align-items: center; margin: 1rem 0; flex-wrap: wrap; }
    .form-control { padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; width: 100%; box-sizing: border-box; }
    .coupon-section .form-control { flex: 1; }
    .total-line { font-size: 1.25rem; padding: 1rem 0; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; }
    textarea { width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
    .btn { padding: 0.75rem 1.5rem; border-radius: 4px; cursor: pointer; border: none; }
    .btn-primary { background: #007bff; color: white; }
    .btn-outline { border: 1px solid #007bff; color: #007bff; background: white; }
    .btn-lg { width: 100%; padding: 1rem; font-size: 1.1rem; }
    .btn:disabled { opacity: 0.6; }
    .error { color: #e74c3c; margin-top: 0.5rem; }
    .discount { color: #28a745; }
    @media (max-width: 768px) { .checkout-content { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutComponent {
  address = '';
  couponCode = '';
  discount: number | null = null;
  couponError = '';
  error = '';
  loading = false;

  constructor(public cartService: CartService, private api: ApiService, private auth: AuthService, private router: Router) {}

  applyCoupon() {
    if (!this.couponCode) return;
    const total = this.cartService.cart()?.total || 0;
    this.api.get<any>('payments/validate-coupon', { code: this.couponCode, orderAmount: total })
      .subscribe({
        next: (r: any) => {
          if (r.isValid) { this.discount = r.discountAmount; this.couponError = ''; }
          else { this.couponError = r.errorMessage; this.discount = null; }
        },
        error: () => this.couponError = 'Invalid coupon'
      });
  }

  placeOrder() {
    if (!this.address) return;
    this.loading = true;
    this.error = '';
    this.cartService.checkout({
      shippingAddress: this.address,
      couponCode: this.discount ? this.couponCode : undefined
    }).subscribe({
      next: () => { this.router.navigate(['/orders']); this.loading = false; },
      error: (err) => { this.error = err.error?.error || 'Checkout failed'; this.loading = false; }
    });
  }
}
