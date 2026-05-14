using AutoMapper;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Orders.Commands;

public record CheckoutCommand : IRequest<OrderDto>
{
    public string UserId { get; init; } = string.Empty;
    public string ShippingAddress { get; init; } = string.Empty;
    public string? CouponCode { get; init; }
}

public class CheckoutCommandHandler : IRequestHandler<CheckoutCommand, OrderDto>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public CheckoutCommandHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<OrderDto> Handle(CheckoutCommand request, CancellationToken cancellationToken)
    {
        var cart = await _context.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == request.UserId, cancellationToken);

        if (cart == null || !cart.Items.Any())
            throw new InvalidOperationException("Cart is empty");

        decimal totalAmount = cart.Items.Sum(i => i.Product.Price * i.Quantity);
        decimal? discountAmount = 0;

        // Apply coupon if provided
        Coupon? coupon = null;
        if (!string.IsNullOrWhiteSpace(request.CouponCode))
        {
            coupon = await _context.Coupons
                .FirstOrDefaultAsync(c => c.Code == request.CouponCode && c.IsActive, cancellationToken);

            if (coupon == null)
                throw new InvalidOperationException("Invalid coupon code");

            if (coupon.ExpiryDate.HasValue && coupon.ExpiryDate < DateTime.UtcNow)
                throw new InvalidOperationException("Coupon has expired");

            if (coupon.MaxUsageCount.HasValue && coupon.CurrentUsageCount >= coupon.MaxUsageCount)
                throw new InvalidOperationException("Coupon usage limit reached");

            if (coupon.MinimumOrderAmount.HasValue && totalAmount < coupon.MinimumOrderAmount.Value)
                throw new InvalidOperationException($"Minimum order amount of {coupon.MinimumOrderAmount.Value} not met");

            discountAmount = coupon.DiscountType == DiscountType.Percentage
                ? totalAmount * (coupon.DiscountValue / 100)
                : coupon.DiscountValue;

            if (discountAmount > totalAmount)
                discountAmount = totalAmount;

            coupon.CurrentUsageCount++;
        }

        var order = new Order
        {
            UserId = request.UserId,
            Status = OrderStatus.Pending,
            TotalAmount = totalAmount,
            DiscountAmount = discountAmount,
            CouponCode = request.CouponCode,
            ShippingAddress = request.ShippingAddress
        };

        foreach (var cartItem in cart.Items)
        {
            var product = cartItem.Product;
            if (product.StockQuantity < cartItem.Quantity)
                throw new InvalidOperationException($"Insufficient stock for product: {product.Name}");

            product.StockQuantity -= cartItem.Quantity;

            order.OrderItems.Add(new OrderItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                UnitPrice = product.Price,
                Quantity = cartItem.Quantity
            });
        }

        _context.Orders.Add(order);

        // Clear cart
        _context.CartItems.RemoveRange(cart.Items);
        _context.Carts.Remove(cart);

        await _context.SaveChangesAsync(cancellationToken);

        return _mapper.Map<OrderDto>(order);
    }
}
