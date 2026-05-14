using AutoMapper;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Wishlists.Queries;

public record GetWishlistQuery(string UserId) : IRequest<WishlistDto?>;

public class GetWishlistQueryHandler : IRequestHandler<GetWishlistQuery, WishlistDto?>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public GetWishlistQueryHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<WishlistDto?> Handle(GetWishlistQuery request, CancellationToken cancellationToken)
    {
        var wishlist = await _context.Wishlists
            .Include(w => w.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(w => w.UserId == request.UserId, cancellationToken);

        return wishlist == null ? null : _mapper.Map<WishlistDto>(wishlist);
    }
}
