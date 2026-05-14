using ECommerce.Application.Common.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Coupons.Commands;

public record DeleteCouponCommand(int Id) : IRequest<Unit>;

public class DeleteCouponCommandHandler : IRequestHandler<DeleteCouponCommand, Unit>
{
    private readonly IApplicationDbContext _context;

    public DeleteCouponCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Unit> Handle(DeleteCouponCommand request, CancellationToken cancellationToken)
    {
        var coupon = await _context.Coupons
            .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken);
        if (coupon == null)
            throw new KeyNotFoundException("Coupon not found");

        _context.Coupons.Remove(coupon);
        await _context.SaveChangesAsync(cancellationToken);
        return Unit.Value;
    }
}
