export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  stockQuantity: number;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
  createdAt: Date;
}

export interface ProductDetail {
  id: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  stockQuantity: number;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
  images: string[];
  createdAt: Date;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  parentId?: number;
  productCount: number;
}

export interface CategoryTree {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  parentId?: number;
  productCount: number;
  children: CategoryTree[];
}

export interface Cart {
  id: number;
  userId: string;
  items: CartItem[];
  total: number;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  imageUrl?: string;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: number;
  userId: string;
  status: OrderStatus;
  totalAmount: number;
  discountAmount?: number;
  couponCode?: string;
  shippingAddress: string;
  createdAt: Date;
  orderItems: OrderItem[];
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export enum OrderStatus {
  Pending = 0,
  Processing = 1,
  Shipped = 2,
  Delivered = 3,
  Cancelled = 4
}

export interface WishlistItem {
  id: number;
  productId: number;
  productName: string;
  price: number;
  imageUrl?: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  email: string;
  role: string;
  succeeded: boolean;
  errors: string[];
}

export interface PaginatedList<T> {
  items: T[];
  pageNumber: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}
