using ECommerce.Application.Common.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Coupons.Queries;

public record ValidateCouponQuery(string Code, decimal OrderAmount) : IRequest<(bool IsValid, string? ErrorMessage, decimal? DiscountAmount)>;

public class ValidateCouponQueryHandler : IRequestHandler<ValidateCouponQuery, (bool IsValid, string? ErrorMessage, decimal? DiscountAmount)>
{
    private readonly IApplicationDbContext _context;

    public ValidateCouponQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<(bool IsValid, string? ErrorMessage, decimal? DiscountAmount)> Handle(
        ValidateCouponQuery request, CancellationToken cancellationToken)
    {
        var coupon = await _context.Coupons
            .FirstOrDefaultAsync(c => c.Code == request.Code.ToUpper() && c.IsActive, cancellationToken);

        if (coupon == null)
            return (false, "Invalid coupon code", null);

        if (coupon.ExpiryDate.HasValue && coupon.ExpiryDate < DateTime.UtcNow)
            return (false, "Coupon has expired", null);

        if (coupon.MaxUsageCount.HasValue && coupon.CurrentUsageCount >= coupon.MaxUsageCount)
            return (false, "Coupon usage limit reached", null);

        if (coupon.MinimumOrderAmount.HasValue && request.OrderAmount < coupon.MinimumOrderAmount.Value)
            return (false, $"Minimum order amount of {coupon.MinimumOrderAmount.Value} not met", null);

        var discount = coupon.DiscountType == Domain.Enums.DiscountType.Percentage
            ? request.OrderAmount * (coupon.DiscountValue / 100)
            : coupon.DiscountValue;

        if (discount > request.OrderAmount)
            discount = request.OrderAmount;

        return (true, null, discount);
    }
}
