# 🛍️ ECommerce Full-Stack Application

A scalable full-stack E-Commerce application built with **ASP.NET Core (.NET 10)** and **Angular 21**, following **Clean Architecture** principles.

## 🏗️ Architecture

```
ECommerce/
├── admin-panel/                    # Angular Admin SPA (Standalone Components)
├── end-user-app/                   # Angular Customer SPA (Standalone Components)
├── src/
│   ├── ECommerce.Domain/           # Entities, Enums, Value Objects
│   ├── ECommerce.Application/      # CQRS (MediatR), DTOs, Validators
│   ├── ECommerce.Infrastructure/   # EF Core, Identity, JWT, Stripe, File Upload
│   ├── ECommerce.API.Admin/        # Admin Web API (Protected)
│   └── ECommerce.API.Public/       # Public Web API
├── ECommerce.slnx
└── README.md
```

### 🧩 Layers

| Layer | Description | Dependencies |
|-------|-------------|-------------|
| **Domain** | Core business entities & rules | None |
| **Application** | CQRS commands/queries, DTOs, validation | Domain |
| **Infrastructure** | EF Core, Identity, JWT, Stripe, File storage | Application |
| **API.Admin** | Admin controllers (secured) | Infrastructure |
| **API.Public** | Public controllers (customer-facing) | Infrastructure |

## ✨ Features

### ✅ Completed
- **Clean Architecture** with Domain → Application → Infrastructure → API layers
- **CQRS Pattern** using MediatR (commands & queries separated)
- **FluentValidation** for request validation
- **AutoMapper** for entity-to-DTO mapping
- **ASP.NET Core Identity** (User registration/login)
- **JWT Authentication** with role-based authorization (Admin/Customer)
- **Global Exception Handling** middleware
- **Serilog** logging to console + file
- **Swagger/OpenAPI** documentation
- **CRUD Operations**: Products, Categories, Coupons
- **E-Commerce Flow**: Browse → Cart → Checkout → Orders
- **Shopping Cart** (DB-persisted per user)
- **Coupon/Discount System** (percentage + fixed amount)
- **Wishlist** (add/remove products)
- **Stripe Payment** integration (PaymentIntent + Webhook)
- **Product Search, Filter & Pagination**
- **Auto-run Angular apps** via SpaProxyMiddleware
- **Seed Data**: Admin user, categories, products, sample coupon

### 🚀 Run Commands

#### Prerequisites
- .NET SDK 10.0+
- Node.js 18+ & npm
- SQL Server LocalDB (installed with Visual Studio)
- Angular CLI (`npm install -g @angular/cli`)

#### Run Admin Panel (Backend + Frontend)
```bash
cd ECommerce
dotnet run --project src/ECommerce.API.Admin
```
This automatically launches `admin-panel` (Angular) on **http://localhost:4200** and the API on **http://localhost:5001**.

#### Run Customer App (Backend + Frontend)
```bash
cd ECommerce
dotnet run --project src/ECommerce.API.Public
```
This automatically launches `end-user-app` (Angular) on **http://localhost:4201** and the API on **http://localhost:5002**.

### 🔐 Default Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@eshop.com` | `Admin123!` |
| **Customer** | `customer@eshop.com` | `Customer123!` |

### 🎯 Sample Coupon
- Code: **WELCOME10** — 10% off orders over $50

## 📡 API Endpoints

### Public API (`/api`)
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `auth/register` | POST | - | Register new user |
| `auth/login` | POST | - | Login |
| `products` | GET | - | List products (search, filter, paginate) |
| `products/{id}` | GET | - | Product details |
| `cart` | GET | ✓ | Get user cart |
| `cart/add` | POST | ✓ | Add to cart |
| `cart/items/{id}` | PUT | ✓ | Update cart item |
| `cart/items/{id}` | DELETE | ✓ | Remove from cart |
| `orders/checkout` | POST | ✓ | Place order |
| `orders` | GET | ✓ | My orders |
| `wishlist` | GET | ✓ | Get wishlist |
| `wishlist/{productId}` | POST | ✓ | Add to wishlist |
| `wishlist/{productId}` | DELETE | ✓ | Remove from wishlist |
| `payments/create-payment-intent` | POST | ✓ | Create Stripe payment |
| `payments/webhook` | POST | - | Stripe webhook |
| `payments/validate-coupon` | GET | - | Validate coupon code |

### Admin API (`/api`)
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `products` | GET/POST | Admin | List/Create products |
| `products/{id}` | PUT/DELETE | Admin | Update/Delete product |
| `categories` | GET/POST | Admin | List/Create categories |
| `categories/{id}` | PUT/DELETE | Admin | Update/Delete category |
| `orders` | GET | Admin | List all orders |
| `orders/{id}/status` | PATCH | Admin | Update order status |
| `coupons` | GET/POST | Admin | List/Create coupons |
| `coupons/{id}` | PUT/DELETE | Admin | Update/Delete coupon |
| `users` | GET | Admin | List all users |

## 🛠️ Tech Stack

### Backend
- **.NET 10** (ASP.NET Core Web API)
- **Entity Framework Core** + SQL Server (LocalDB)
- **MediatR** (CQRS)
- **AutoMapper**
- **FluentValidation**
- **ASP.NET Core Identity**
- **JWT Bearer Authentication**
- **Serilog** (logging)
- **Stripe.net** (payment processing)

### Frontend
- **Angular 21** (Standalone Components)
- **TypeScript**
- **SCSS** styling
- **HttpClient** + **JWT Interceptor**
- **Route Guards** (Auth + Role-based)
- **Lazy Loading** (all feature components)
- **Signals** (state management)

## 📂 Project Structure

```
src/ECommerce.Domain/
├── Common/BaseEntity.cs
├── Entities/ (Product, Category, Cart, Order, Coupon, Wishlist, Payment)
├── Enums/ (OrderStatus, PaymentStatus, DiscountType)
└── ValueObjects/Money.cs

src/ECommerce.Application/
├── Common/ (Interfaces, Behaviors, Mappings)
├── DTOs/ (ProductDto, CartDto, OrderDto, etc.)
├── Products/ (Commands, Queries, Validators)
├── Carts/ (AddToCart, UpdateCartItem, etc.)
├── Orders/ (Checkout, UpdateStatus)
├── Auth/ (Register, Login)
├── Wishlists/ (Add, Remove, Get)
├── Coupons/ (CRUD, Validate)
├── Payments/ (CreateIntent, Webhook)
└── DependencyInjection.cs

src/ECommerce.Infrastructure/
├── Persistence/ (DbContext, Seed)
├── Identity/ (IdentityService)
├── Services/ (JwtService, FileUpload, PaymentService, CurrentUser)
└── DependencyInjection.cs
```

## 🔧 Configuration

Edit `appsettings.json` in each API project:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=ECommerceDb;Trusted_Connection=True;"
  },
  "JwtSettings": {
    "Secret": "your-secret-key-at-least-32-chars",
    "Issuer": "ECommerce",
    "Audience": "ECommerce"
  },
  "Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_..."
  }
}
```

## 📋 Database

Uses **SQL Server LocalDB** with **EF Core Code-First**. Database is auto-created and seeded on first run (`EnsureCreated()` + `ApplicationDbContextSeed`).

## 🎨 Optional Features (Not Implemented)
- Dark mode toggle
- Product rating/reviews
- Email notifications
- Export orders to CSV/PDF
