import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="cart-page">
      <h1>Shopping Cart</h1>
      <div *ngIf="!cartService.cart() || cartService.cart()!.items.length === 0" class="empty">
        <p>Your cart is empty</p>
        <a routerLink="/" class="btn btn-primary">Continue Shopping</a>
      </div>
      <div *ngIf="cartService.cart() && cartService.cart()!.items.length > 0">
        <div class="cart-items">
          <div *ngFor="let item of cartService.cart()!.items" class="cart-item">
            <img [src]="item.imageUrl || 'https://via.placeholder.com/80'" class="item-image" />
            <div class="item-info">
              <h3>{{ item.productName }}</h3>
              <p class="item-price">{{ item.unitPrice | currency }}</p>
            </div>
            <div class="item-qty">
              <button (click)="updateQty(item.id, item.quantity - 1)">-</button>
              <span>{{ item.quantity }}</span>
              <button (click)="updateQty(item.id, item.quantity + 1)">+</button>
            </div>
            <p class="item-total">{{ item.totalPrice | currency }}</p>
            <button (click)="remove(item.id)" class="btn-remove">×</button>
          </div>
        </div>
        <div class="cart-summary">
          <h3>Total: {{ cartService.cart()!.total | currency }}</h3>
          <a routerLink="/checkout" class="btn btn-primary btn-lg">Proceed to Checkout</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-page { max-width: 900px; margin: 0 auto; padding: 2rem; }
    .empty { text-align: center; padding: 3rem; }
    .cart-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; border-bottom: 1px solid #eee; }
    .item-image { width: 80px; height: 80px; object-fit: cover; border-radius: 4px; }
    .item-info { flex: 1; }
    .item-info h3 { margin: 0; }
    .item-price { color: #007bff; font-weight: 500; }
    .item-qty { display: flex; align-items: center; gap: 0.5rem; }
    .item-qty button { width: 30px; height: 30px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
    .item-total { font-weight: bold; min-width: 80px; text-align: right; }
    .btn-remove { background: none; border: none; color: #e74c3c; font-size: 1.5rem; cursor: pointer; }
    .cart-summary { text-align: right; padding: 1rem; margin-top: 1rem; }
    .btn { padding: 0.75rem 1.5rem; border-radius: 4px; text-decoration: none; cursor: pointer; border: none; display: inline-block; }
    .btn-primary { background: #007bff; color: white; }
    .btn-lg { font-size: 1.1rem; padding: 1rem 2rem; }
  `]
})
export class CartComponent {
  constructor(public cartService: CartService) {}

  updateQty(itemId: number, qty: number) {
    if (qty <= 0) this.remove(itemId);
    else this.cartService.updateItem(itemId, qty).subscribe();
  }

  remove(itemId: number) { this.cartService.removeItem(itemId).subscribe(); }
}
