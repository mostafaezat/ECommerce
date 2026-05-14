using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Persistence;

public static class ApplicationDbContextSeed
{
    public static async Task SeedAsync(ApplicationDbContext context, UserManager<IdentityUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        // Ensure roles exist
        if (!await roleManager.RoleExistsAsync("Admin"))
            await roleManager.CreateAsync(new IdentityRole("Admin"));

        if (!await roleManager.RoleExistsAsync("Customer"))
            await roleManager.CreateAsync(new IdentityRole("Customer"));

        // Seed Admin user
        if (await userManager.FindByEmailAsync("admin@eshop.com") == null)
        {
            var adminUser = new IdentityUser
            {
                UserName = "admin@eshop.com",
                Email = "admin@eshop.com",
                EmailConfirmed = true
            };
            var result = await userManager.CreateAsync(adminUser, "Admin123!");
            if (result.Succeeded)
                await userManager.AddToRoleAsync(adminUser, "Admin");
        }

        // Seed Customer user
        if (await userManager.FindByEmailAsync("customer@eshop.com") == null)
        {
            var customerUser = new IdentityUser
            {
                UserName = "customer@eshop.com",
                Email = "customer@eshop.com",
                EmailConfirmed = true
            };
            var result = await userManager.CreateAsync(customerUser, "Customer123!");
            if (result.Succeeded)
                await userManager.AddToRoleAsync(customerUser, "Customer");
        }

        // Seed Categories
        if (!await context.Categories.AnyAsync())
        {
            var categories = new List<Category>
            {
                new() { Name = "Electronics", Description = "Electronic devices and accessories" },
                new() { Name = "Clothing", Description = "Apparel and fashion items" },
                new() { Name = "Books", Description = "Books and educational materials" },
                new() { Name = "Home & Garden", Description = "Home improvement and garden supplies" }
            };
            context.Categories.AddRange(categories);
            await context.SaveChangesAsync();

            // Seed Products
            var products = new List<Product>
            {
                new() { Name = "Smartphone X", Description = "Latest model with advanced features", Price = 999.99m, StockQuantity = 50, CategoryId = categories[0].Id, IsActive = true },
                new() { Name = "Laptop Pro", Description = "High-performance laptop for professionals", Price = 1499.99m, StockQuantity = 30, CategoryId = categories[0].Id, IsActive = true },
                new() { Name = "Cotton T-Shirt", Description = "Comfortable cotton t-shirt", Price = 29.99m, StockQuantity = 100, CategoryId = categories[1].Id, IsActive = true },
                new() { Name = "Denim Jacket", Description = "Classic denim jacket", Price = 89.99m, StockQuantity = 40, CategoryId = categories[1].Id, IsActive = true },
                new() { Name = "C# Programming Guide", Description = "Comprehensive guide to C#", Price = 49.99m, StockQuantity = 60, CategoryId = categories[2].Id, IsActive = true },
                new() { Name = "Clean Architecture", Description = "Best practices for software architecture", Price = 39.99m, StockQuantity = 45, CategoryId = categories[2].Id, IsActive = true },
                new() { Name = "Indoor Plant Set", Description = "Set of 3 easy-care indoor plants", Price = 59.99m, StockQuantity = 25, CategoryId = categories[3].Id, IsActive = true },
                new() { Name = "Garden Tool Kit", Description = "Complete set of garden tools", Price = 79.99m, StockQuantity = 35, CategoryId = categories[3].Id, IsActive = true }
            };
            context.Products.AddRange(products);
            await context.SaveChangesAsync();
        }

        // Seed Coupon
        if (!await context.Coupons.AnyAsync())
        {
            context.Coupons.Add(new Coupon
            {
                Code = "WELCOME10",
                DiscountType = DiscountType.Percentage,
                DiscountValue = 10,
                MinimumOrderAmount = 50,
                MaxUsageCount = 100,
                ExpiryDate = DateTime.UtcNow.AddDays(30),
                IsActive = true
            });
            await context.SaveChangesAsync();
        }
    }
}
