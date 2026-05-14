using ECommerce.Application.Products.Commands;
using ECommerce.Application.Products.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Admin.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ProductsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ProductsController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    public async Task<IActionResult> GetProducts([FromQuery] GetProductsQuery query)
        => Ok(await _mediator.Send(query));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProduct(int id)
        => Ok(await _mediator.Send(new GetProductByIdQuery(id)));

    [HttpGet("{id}/details")]
    public async Task<IActionResult> GetProductDetails(int id)
        => Ok(await _mediator.Send(new GetProductDetailQuery(id)));

    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromForm] CreateProductCommand command)
    {
        if (Request.Form.Files.Count > 0)
        {
            var file = Request.Form.Files[0];
            var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream);
            memoryStream.Position = 0;
            command = command with
            {
                ImageStream = memoryStream,
                ImageFileName = file.FileName
            };
        }
        return Ok(await _mediator.Send(command));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromForm] UpdateProductCommand command)
    {
        command = command with { Id = id };
        if (Request.Form.Files.Count > 0)
        {
            var file = Request.Form.Files[0];
            var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream);
            memoryStream.Position = 0;
            command = command with
            {
                ImageStream = memoryStream,
                ImageFileName = file.FileName
            };
        }
        return Ok(await _mediator.Send(command));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProduct(int id)
        => Ok(await _mediator.Send(new DeleteProductCommand(id)));
}
