import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Coupon, DiscountType } from '../../core/models/interfaces';

@Component({
  selector: 'app-coupon-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Coupons</h1>
        <button (click)="showForm = true; editingCoupon = null; formData = { code: '', discountType: 0, discountValue: 0, minimumOrderAmount: null, maxUsageCount: null, expiryDate: null }" class="btn btn-primary">+ Add Coupon</button>
      </div>

      <div *ngIf="showForm" class="form-card">
        <h2>{{ editingCoupon ? 'Edit' : 'New' }} Coupon</h2>
        <form (ngSubmit)="saveCoupon()">
          <div class="form-row">
            <div class="form-group">
              <label>Code</label>
              <input type="text" [(ngModel)]="formData.code" name="code" class="form-control" required />
            </div>
            <div class="form-group">
              <label>Discount Type</label>
              <select [(ngModel)]="formData.discountType" name="type" class="form-control">
                <option [value]="0">Percentage</option>
                <option [value]="1">Fixed Amount</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Value</label>
              <input type="number" [(ngModel)]="formData.discountValue" name="value" step="0.01" class="form-control" required />
            </div>
            <div class="form-group">
              <label>Min Order Amount</label>
              <input type="number" [(ngModel)]="formData.minimumOrderAmount" name="min" step="0.01" class="form-control" />
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">{{ editingCoupon ? 'Update' : 'Create' }}</button>
            <button type="button" (click)="showForm = false" class="btn btn-outline">Cancel</button>
          </div>
        </form>
      </div>

      <table class="table">
        <thead>
          <tr><th>Code</th><th>Type</th><th>Value</th><th>Usage</th><th>Expires</th><th>Active</th><th>Actions</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let c of coupons">
            <td>{{ c.code }}</td>
            <td>{{ c.discountType === 0 ? '%' : '$' }}</td>
            <td>{{ c.discountValue }}</td>
            <td>{{ c.currentUsageCount }}/{{ c.maxUsageCount || '∞' }}</td>
            <td>{{ c.expiryDate ? (c.expiryDate | date) : 'Never' }}</td>
            <td>{{ c.isActive ? '✓' : '✗' }}</td>
            <td>
              <button (click)="editCoupon(c)" class="btn-sm btn-edit">Edit</button>
              <button (click)="deleteCoupon(c.id)" class="btn-sm btn-delete">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .form-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 2rem; max-width: 600px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    .form-control { width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
    .form-actions { display: flex; gap: 1rem; }
    .table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .table th, .table td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #eee; }
    .table th { background: #f8f9fa; font-weight: 600; }
    .btn { padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; border: none; }
    .btn-primary { background: #007bff; color: white; }
    .btn-outline { border: 1px solid #ddd; background: white; }
    .btn-sm { padding: 0.25rem 0.5rem; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.25rem; }
    .btn-edit { background: #ffc107; color: #333; }
    .btn-delete { background: #e74c3c; color: white; }
  `]
})
export class CouponListComponent implements OnInit {
  coupons: Coupon[] = [];
  showForm = false;
  editingCoupon: Coupon | null = null;
  formData: any = {};

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadCoupons(); }

  loadCoupons() { this.api.get<Coupon[]>('coupons').subscribe(r => this.coupons = r); }

  editCoupon(c: Coupon) {
    this.editingCoupon = c;
    this.formData = { ...c };
    this.showForm = true;
  }

  saveCoupon() {
    if (this.editingCoupon) {
      this.api.put('coupons', this.editingCoupon.id, this.formData)
        .subscribe(() => { this.loadCoupons(); this.showForm = false; });
    } else {
      this.api.post('coupons', this.formData)
        .subscribe(() => { this.loadCoupons(); this.showForm = false; });
    }
  }

  deleteCoupon(id: number) {
    if (confirm('Delete this coupon?')) this.api.delete('coupons', id).subscribe(() => this.loadCoupons());
  }
}
