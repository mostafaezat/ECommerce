import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { CategoryTree } from '../../core/models/interfaces';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Categories</h1>
        <button (click)="showForm = true; editingCategory = null; resetForm()" class="btn btn-primary">+ Add Category</button>
      </div>

      <div *ngIf="showForm" class="form-card">
        <h2>{{ editingCategory ? 'Edit' : 'New' }} Category</h2>
        <form (ngSubmit)="saveCategory()">
          <div class="form-group">
            <label>Name</label>
            <input type="text" [(ngModel)]="formData.name" name="name" class="form-control" required />
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea [(ngModel)]="formData.description" name="description" class="form-control" rows="2"></textarea>
          </div>
          <div class="form-group">
            <label>Parent Category</label>
            <select [(ngModel)]="formData.parentId" name="parentId" class="form-control">
              <option [value]="null">None (Root Category)</option>
              <ng-container *ngTemplateOutlet="catOptions; context: { cats: categoryTree, level: 0 }"></ng-container>
            </select>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">{{ editingCategory ? 'Update' : 'Create' }}</button>
            <button type="button" (click)="showForm = false" class="btn btn-outline">Cancel</button>
          </div>
        </form>
      </div>

      <table class="table">
        <thead>
          <tr><th>ID</th><th>Name</th><th>Description</th><th>Parent</th><th>Products</th><th>Actions</th></tr>
        </thead>
        <tbody>
          <ng-container *ngTemplateOutlet="catRows; context: { cats: categoryTree, level: 0 }"></ng-container>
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

    <ng-template #catRows let-cats="cats" let-level="level">
      <ng-container *ngFor="let cat of cats">
        <tr>
          <td>{{ cat.id }}</td>
          <td><span [style.marginLeft.px]="level * 20">{{ '— '.repeat(level) }}{{ cat.name }}</span></td>
          <td>{{ cat.description }}</td>
          <td>{{ getParentName(cat.parentId) }}</td>
          <td>{{ cat.productCount }}</td>
          <td>
            <button (click)="editCategory(cat)" class="btn-sm btn-edit">Edit</button>
            <button (click)="deleteCategory(cat.id)" class="btn-sm btn-delete">Delete</button>
          </td>
        </tr>
        <ng-container *ngIf="cat.children?.length">
          <ng-container *ngTemplateOutlet="catRows; context: { cats: cat.children, level: level + 1 }"></ng-container>
        </ng-container>
      </ng-container>
    </ng-template>
  `,
  styles: [`
    .page { padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .form-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 2rem; max-width: 500px; }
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
export class CategoryListComponent implements OnInit {
  categoryTree: CategoryTree[] = [];
  categories: any[] = [];
  showForm = false;
  editingCategory: any = null;
  formData = { name: '', description: '', parentId: null as number | null };

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadCategories(); }

  loadCategories() {
    this.api.get<any[]>('categories').subscribe(r => {
      this.categories = r;
    });
    this.api.get<CategoryTree[]>('categories/tree').subscribe(r => {
      this.categoryTree = r;
    });
  }

  getParentName(parentId: number | null | undefined): string {
    if (!parentId) return '—';
    const parent = this.categories.find(c => c.id === parentId);
    return parent ? parent.name : '—';
  }

  resetForm() {
    this.formData = { name: '', description: '', parentId: null };
  }

  editCategory(c: any) {
    this.editingCategory = c;
    this.formData = { name: c.name, description: c.description || '', parentId: c.parentId || null };
    this.showForm = true;
  }

  saveCategory() {
    if (this.editingCategory) {
      this.api.put('categories', this.editingCategory.id, this.formData)
        .subscribe(() => { this.loadCategories(); this.showForm = false; });
    } else {
      this.api.post('categories', this.formData)
        .subscribe(() => { this.loadCategories(); this.showForm = false; });
    }
  }

  deleteCategory(id: number) {
    if (confirm('Delete this category?')) this.api.delete('categories', id).subscribe(() => this.loadCategories());
  }
}
