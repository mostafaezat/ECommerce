using AutoMapper;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Wishlists.Commands;

public record RemoveFromWishlistCommand(string UserId, int ProductId) : IRequest<WishlistDto>;

public class RemoveFromWishlistCommandHandler : IRequestHandler<RemoveFromWishlistCommand, WishlistDto>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public RemoveFromWishlistCommandHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<WishlistDto> Handle(RemoveFromWishlistCommand request, CancellationToken cancellationToken)
    {
        var wishlist = await _context.Wishlists
            .Include(w => w.Items)
            .FirstOrDefaultAsync(w => w.UserId == request.UserId, cancellationToken);

        if (wishlist == null)
            throw new KeyNotFoundException("Wishlist not found");

        var item = wishlist.Items.FirstOrDefault(i => i.ProductId == request.ProductId);
        if (item != null)
        {
            wishlist.Items.Remove(item);
            await _context.SaveChangesAsync(cancellationToken);
        }

        return _mapper.Map<WishlistDto>(wishlist);
    }
}
