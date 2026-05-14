import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Order, OrderStatus } from '../../core/models/interfaces';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Orders</h1>
      <table class="table">
        <thead>
          <tr>
            <th>ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let o of orders">
            <td>{{ o.id }}</td>
            <td>{{ o.userId }}</td>
            <td>{{ o.totalAmount | currency }}</td>
            <td><span class="status" [class]="getStatusClass(o.status)">{{ getStatusLabel(o.status) }}</span></td>
            <td>{{ o.createdAt | date:'medium' }}</td>
            <td>
              <select [(ngModel)]="o.status" (change)="updateStatus(o)" class="status-select">
                <option [value]="0">Pending</option>
                <option [value]="1">Processing</option>
                <option [value]="2">Shipped</option>
                <option [value]="3">Delivered</option>
                <option [value]="4">Cancelled</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; }
    h1 { margin-bottom: 2rem; }
    .table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .table th, .table td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #eee; }
    .table th { background: #f8f9fa; font-weight: 600; }
    .status { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem; }
    .status-select { padding: 0.25rem; border: 1px solid #ddd; border-radius: 4px; }
    :host ::ng-deep .pending { background: #fff3cd; color: #856404; }
    :host ::ng-deep .processing { background: #cce5ff; color: #004085; }
    :host ::ng-deep .shipped { background: #d4edda; color: #155724; }
    :host ::ng-deep .delivered { background: #d4edda; color: #155724; }
    :host ::ng-deep .cancelled { background: #f8d7da; color: #721c24; }
  `]
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadOrders(); }

  loadOrders() { this.api.get<Order[]>('orders', { isAdmin: true }).subscribe(r => this.orders = r); }

  getStatusLabel(s: OrderStatus): string { return OrderStatus[s]; }
  getStatusClass(s: OrderStatus): string { return OrderStatus[s].toLowerCase(); }

  updateStatus(order: Order) {
    this.api.patch('orders', `${order.id}/status`, { status: order.status }).subscribe();
  }
}
