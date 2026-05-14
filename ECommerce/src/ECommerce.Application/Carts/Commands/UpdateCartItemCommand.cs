using AutoMapper;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Carts.Commands;

public record UpdateCartItemCommand(string UserId, int CartItemId, int Quantity) : IRequest<CartDto>;

public class UpdateCartItemCommandHandler : IRequestHandler<UpdateCartItemCommand, CartDto>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public UpdateCartItemCommandHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<CartDto> Handle(UpdateCartItemCommand request, CancellationToken cancellationToken)
    {
        var cart = await _context.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == request.UserId, cancellationToken);
        if (cart == null)
            throw new KeyNotFoundException("Cart not found");

        var item = cart.Items.FirstOrDefault(i => i.Id == request.CartItemId);
        if (item == null)
            throw new KeyNotFoundException("Cart item not found");

        if (request.Quantity <= 0)
            cart.Items.Remove(item);
        else
            item.Quantity = request.Quantity;

        await _context.SaveChangesAsync(cancellationToken);
        return _mapper.Map<CartDto>(cart);
    }
}
