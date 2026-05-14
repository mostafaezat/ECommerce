using ECommerce.Application.Carts.Commands;
using ECommerce.Application.Carts.Queries;
using ECommerce.Application.Common.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Public.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ICurrentUserService _currentUser;

    public CartController(IMediator mediator, ICurrentUserService currentUser)
    {
        _mediator = mediator;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var cart = await _mediator.Send(new GetCartQuery(_currentUser.UserId!));
        return cart != null ? Ok(cart) : Ok(new { items = new List<object>() });
    }

    [HttpPost("add")]
    public async Task<IActionResult> AddToCart(AddToCartCommand command)
        => Ok(await _mediator.Send(command with { UserId = _currentUser.UserId! }));

    [HttpPut("items/{cartItemId}")]
    public async Task<IActionResult> UpdateCartItem(int cartItemId, UpdateCartItemCommand command)
        => Ok(await _mediator.Send(command with { UserId = _currentUser.UserId!, CartItemId = cartItemId }));

    [HttpDelete("items/{cartItemId}")]
    public async Task<IActionResult> RemoveFromCart(int cartItemId)
        => Ok(await _mediator.Send(new RemoveFromCartCommand(_currentUser.UserId!, cartItemId)));
}
