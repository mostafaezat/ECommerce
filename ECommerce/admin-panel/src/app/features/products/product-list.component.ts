import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Product, CategoryTree, PaginatedList } from '../../core/models/interfaces';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Products</h1>
        <button (click)="showForm = true; editingProduct = null; resetForm()" class="btn btn-primary">+ Add Product</button>
      </div>

      <div *ngIf="showForm" class="form-card">
        <h2>{{ editingProduct ? 'Edit' : 'New' }} Product</h2>
        <form (ngSubmit)="saveProduct()">
          <div class="form-row">
            <div class="form-group">
              <label>Name</label>
              <input type="text" [(ngModel)]="formData.name" name="name" class="form-control" required />
            </div>
            <div class="form-group">
              <label>Price</label>
              <input type="number" [(ngModel)]="formData.price" name="price" step="0.01" class="form-control" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Stock</label>
              <input type="number" [(ngModel)]="formData.stockQuantity" name="stock" class="form-control" required />
            </div>
            <div class="form-group">
              <label>Category</label>
              <select [(ngModel)]="formData.categoryId" name="category" class="form-control" required>
                <option value="">Select...</option>
                <ng-container *ngTemplateOutlet="catOptions; context: { cats: categoryTree, level: 0 }"></ng-container>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea [(ngModel)]="formData.description" name="description" class="form-control" rows="3"></textarea>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">{{ editingProduct ? 'Update' : 'Create' }}</button>
            <button type="button" (click)="showForm = false" class="btn btn-outline">Cancel</button>
          </div>
        </form>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Price</th><th>Stock</th><th>Category</th><th>Active</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of products">
            <td>{{ p.id }}</td>
            <td>{{ p.name }}</td>
            <td>{{ p.price | currency }}</td>
            <td>{{ p.stockQuantity }}</td>
            <td>{{ p.categoryName }}</td>
            <td>{{ p.isActive ? '✓' : '✗' }}</td>
            <td>
              <button (click)="editProduct(p)" class="btn-sm btn-edit">Edit</button>
              <button (click)="deleteProduct(p.id)" class="btn-sm btn-delete">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ng-template #catOptions let-cats="cats" let-level="level">
      <ng-container *ngFor="let cat of cats">
        <option [value]="cat.id">{{ '  '.repeat(level) }}{{ cat.name }}</option>
        <ng-container *ngIf="cat.children?.length">
          <ng-container *ngTemplateOutlet="catOptions; context: { cats: cat.children, level: level + 1 }"></ng-container>
        </ng-container>
      </ng-container>
    </ng-template>
  `,
  styles: [`
    .page { padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .form-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 2rem; }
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
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  categoryTree: CategoryTree[] = [];
  showForm = false;
  editingProduct: Product | null = null;
  formData = { name: '', description: '', price: 0, stockQuantity: 0, categoryId: 0 };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadProducts();
    this.api.get<CategoryTree[]>('categories/tree').subscribe(r => this.categoryTree = r);
  }

  resetForm() {
    this.formData = { name: '', description: '', price: 0, stockQuantity: 0, categoryId: 0 };
  }

  loadProducts() {
    this.api.get<PaginatedList<Product>>('products', { pageSize: 100, isAdmin: true }).subscribe(r => this.products = r.items);
  }

  editProduct(p: Product) {
    this.editingProduct = p;
    this.formData = { name: p.name, description: p.description || '', price: p.price, stockQuantity: p.stockQuantity, categoryId: p.categoryId };
    this.showForm = true;
  }

  saveProduct() {
    if (this.editingProduct) {
      this.api.put('products', this.editingProduct.id, this.formData).subscribe(() => { this.loadProducts(); this.showForm = false; });
    } else {
      this.api.post('products', this.formData).subscribe(() => { this.loadProducts(); this.showForm = false; });
    }
  }

  deleteProduct(id: number) {
    if (confirm('Delete this product?')) this.api.delete('products', id).subscribe(() => this.loadProducts());
  }
}
