using AutoMapper;
using AutoMapper.QueryableExtensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Coupons.Queries;

public record GetCouponsQuery : IRequest<List<CouponDto>>;

public class GetCouponsQueryHandler : IRequestHandler<GetCouponsQuery, List<CouponDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public GetCouponsQueryHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<List<CouponDto>> Handle(GetCouponsQuery request, CancellationToken cancellationToken)
    {
        return await _context.Coupons
            .OrderByDescending(c => c.CreatedAt)
            .ProjectTo<CouponDto>(_mapper.ConfigurationProvider)
            .ToListAsync(cancellationToken);
    }
}
