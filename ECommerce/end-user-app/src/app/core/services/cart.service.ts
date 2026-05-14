import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { Cart, CartItem } from '../models/interfaces';
import { AuthService } from './auth.service';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CartService {
  cart = signal<Cart | null>(null);
  itemCount = signal(0);

  constructor(private api: ApiService, private auth: AuthService) {}

  getCart(): Observable<Cart> {
    return this.api.get<Cart>('cart').pipe(
      tap(cart => {
        this.cart.set(cart);
        this.itemCount.set(cart.items.reduce((sum, i) => sum + i.quantity, 0));
      })
    );
  }

  addToCart(productId: number, quantity: number = 1): Observable<Cart> {
    return this.api.post<Cart>('cart/add', { productId, quantity }).pipe(
      tap(cart => {
        this.cart.set(cart);
        this.itemCount.set(cart.items.reduce((sum, i) => sum + i.quantity, 0));
      })
    );
  }

  updateItem(cartItemId: number, quantity: number): Observable<Cart> {
    return this.api.put<Cart>('cart/items', cartItemId, { quantity }).pipe(
      tap(cart => {
        this.cart.set(cart);
        this.itemCount.set(cart.items.reduce((sum, i) => sum + i.quantity, 0));
      })
    );
  }

  removeItem(cartItemId: number): Observable<Cart> {
    return this.api.delete<Cart>('cart/items', cartItemId).pipe(
      tap(cart => {
        this.cart.set(cart);
        this.itemCount.set(cart.items.reduce((sum, i) => sum + i.quantity, 0));
      })
    );
  }

  checkout(data: { shippingAddress: string; couponCode?: string }): Observable<any> {
    return this.api.post('orders/checkout', data).pipe(
      tap(() => {
        this.cart.set(null);
        this.itemCount.set(0);
      })
    );
  }
}
