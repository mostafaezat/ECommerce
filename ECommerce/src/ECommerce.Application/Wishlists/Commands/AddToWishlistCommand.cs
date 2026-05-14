using AutoMapper;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using ECommerce.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Wishlists.Commands;

public record AddToWishlistCommand(string UserId, int ProductId) : IRequest<WishlistDto>;

public class AddToWishlistCommandHandler : IRequestHandler<AddToWishlistCommand, WishlistDto>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public AddToWishlistCommandHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<WishlistDto> Handle(AddToWishlistCommand request, CancellationToken cancellationToken)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == request.ProductId && p.IsActive, cancellationToken);
        if (product == null)
            throw new KeyNotFoundException("Product not found");

        var wishlist = await _context.Wishlists
            .Include(w => w.Items)
            .FirstOrDefaultAsync(w => w.UserId == request.UserId, cancellationToken);

        if (wishlist == null)
        {
            wishlist = new Wishlist { UserId = request.UserId };
            _context.Wishlists.Add(wishlist);
        }

        if (!wishlist.Items.Any(i => i.ProductId == request.ProductId))
        {
            wishlist.Items.Add(new WishlistItem { ProductId = request.ProductId });
            await _context.SaveChangesAsync(cancellationToken);
        }

        return _mapper.Map<WishlistDto>(wishlist);
    }
}
