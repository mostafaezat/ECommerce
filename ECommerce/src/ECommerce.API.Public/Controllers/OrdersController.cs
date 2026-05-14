using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.Orders.Commands;
using ECommerce.Application.Orders.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Public.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ICurrentUserService _currentUser;

    public OrdersController(IMediator mediator, ICurrentUserService currentUser)
    {
        _mediator = mediator;
        _currentUser = currentUser;
    }

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout(CheckoutCommand command)
        => Ok(await _mediator.Send(command with { UserId = _currentUser.UserId! }));

    [HttpGet]
    public async Task<IActionResult> GetMyOrders()
        => Ok(await _mediator.Send(new GetOrdersQuery { UserId = _currentUser.UserId }));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
        => Ok(await _mediator.Send(new GetOrderByIdQuery(id)));
}
