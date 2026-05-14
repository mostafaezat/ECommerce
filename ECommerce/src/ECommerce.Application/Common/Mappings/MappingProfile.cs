using AutoMapper;
using ECommerce.Application.DTOs;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Common.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // Product
        CreateMap<Product, ProductDto>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category.Name));

        CreateMap<Product, ProductDetailDto>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category.Name))
            .ForMember(d => d.Images, o => o.MapFrom(s =>
                s.ProductImages.OrderBy(pi => pi.SortOrder).Select(pi => pi.ImageUrl).ToList()));

        // ProductImage
        CreateMap<ProductImage, string>()
            .ConvertUsing(pi => pi.ImageUrl);

        // Category
        CreateMap<Category, CategoryDto>();
        CreateMap<Category, CategoryTreeDto>()
            .ForMember(d => d.Children, o => o.Ignore());

        // Cart
        CreateMap<Cart, CartDto>();
        CreateMap<CartItem, CartItemDto>()
            .ForMember(d => d.ProductName, o => o.MapFrom(s => s.Product.Name))
            .ForMember(d => d.UnitPrice, o => o.MapFrom(s => s.Product.Price))
            .ForMember(d => d.ImageUrl, o => o.MapFrom(s => s.Product.ImageUrl));

        // Order
        CreateMap<Order, OrderDto>();
        CreateMap<OrderItem, OrderItemDto>();

        // Coupon
        CreateMap<Coupon, CouponDto>();

        // Wishlist
        CreateMap<WishlistItem, WishlistItemDto>()
            .ForMember(d => d.ProductName, o => o.MapFrom(s => s.Product.Name))
            .ForMember(d => d.Price, o => o.MapFrom(s => s.Product.Price))
            .ForMember(d => d.ImageUrl, o => o.MapFrom(s => s.Product.ImageUrl));
    }
}
