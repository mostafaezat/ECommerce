import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Order, OrderStatus } from '../../core/models/interfaces';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="orders-page">
      <h1>My Orders</h1>
      <div *ngIf="orders.length === 0" class="empty">
        <p>No orders yet</p>
        <a routerLink="/" class="btn">Start Shopping</a>
      </div>
      <div *ngFor="let order of orders" class="order-card">
        <div class="order-header">
          <span>Order #{{ order.id }}</span>
          <span class="status" [class]="getStatusClass(order.status)">{{ getStatusLabel(order.status) }}</span>
          <span>{{ order.createdAt | date:'medium' }}</span>
        </div>
        <div class="order-body">
          <div *ngFor="let item of order.orderItems" class="order-item">
            <span>{{ item.productName }} x {{ item.quantity }}</span>
            <span>{{ item.totalPrice | currency }}</span>
          </div>
        </div>
        <div class="order-footer">
          <span>Total: <strong>{{ order.totalAmount | currency }}</strong></span>
          <span *ngIf="order.discountAmount" class="discount">Discount: -{{ order.discountAmount | currency }}</span>
          <span>Ship to: {{ order.shippingAddress }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .orders-page { max-width: 900px; margin: 0 auto; padding: 2rem; }
    .empty { text-align: center; padding: 3rem; }
    .order-card { border: 1px solid #eee; border-radius: 8px; margin-bottom: 1rem; overflow: hidden; }
    .order-header { background: #f8f9fa; padding: 1rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
    .status { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem; font-weight: 500; }
    .status.pending { background: #fff3cd; color: #856404; }
    .status.processing { background: #cce5ff; color: #004085; }
    .status.shipped { background: #d4edda; color: #155724; }
    .status.delivered { background: #d4edda; color: #155724; }
    .status.cancelled { background: #f8d7da; color: #721c24; }
    .order-body { padding: 1rem; }
    .order-item { display: flex; justify-content: space-between; padding: 0.25rem 0; }
    .order-footer { background: #f8f9fa; padding: 1rem; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; }
    .discount { color: #28a745; }
    .btn { display: inline-block; padding: 0.75rem 1.5rem; background: #007bff; color: white; text-decoration: none; border-radius: 4px; }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<Order[]>('orders').subscribe(r => this.orders = r);
  }

  getStatusLabel(status: OrderStatus): string {
    return OrderStatus[status];
  }

  getStatusClass(status: OrderStatus): string {
    return OrderStatus[status].toLowerCase();
  }
}
