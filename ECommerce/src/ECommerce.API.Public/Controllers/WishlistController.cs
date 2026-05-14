using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.Wishlists.Commands;
using ECommerce.Application.Wishlists.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Public.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WishlistController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ICurrentUserService _currentUser;

    public WishlistController(IMediator mediator, ICurrentUserService currentUser)
    {
        _mediator = mediator;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> GetWishlist()
    {
        var wishlist = await _mediator.Send(new GetWishlistQuery(_currentUser.UserId!));
        return wishlist != null ? Ok(wishlist) : Ok(new { items = new List<object>() });
    }

    [HttpPost("{productId}")]
    public async Task<IActionResult> AddToWishlist(int productId)
        => Ok(await _mediator.Send(new AddToWishlistCommand(_currentUser.UserId!, productId)));

    [HttpDelete("{productId}")]
    public async Task<IActionResult> RemoveFromWishlist(int productId)
        => Ok(await _mediator.Send(new RemoveFromWishlistCommand(_currentUser.UserId!, productId)));
}
