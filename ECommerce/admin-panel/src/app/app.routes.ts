import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./core/auth/login.component').then(m => m.LoginComponent) },
  { path: '', canActivate: [adminGuard], loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'products', canActivate: [adminGuard], loadComponent: () => import('./features/products/product-list.component').then(m => m.ProductListComponent) },
  { path: 'categories', canActivate: [adminGuard], loadComponent: () => import('./features/categories/category-list.component').then(m => m.CategoryListComponent) },
  { path: 'orders', canActivate: [adminGuard], loadComponent: () => import('./features/orders/order-list.component').then(m => m.OrderListComponent) },
  { path: 'coupons', canActivate: [adminGuard], loadComponent: () => import('./features/orders/coupon-list.component').then(m => m.CouponListComponent) },
  { path: '**', redirectTo: '' }
];
