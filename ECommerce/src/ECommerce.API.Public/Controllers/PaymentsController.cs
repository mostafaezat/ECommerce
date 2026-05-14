using ECommerce.Application.Payments.Commands;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Public.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly IMediator _mediator;

    public PaymentsController(IMediator mediator) => _mediator = mediator;

    [HttpPost("create-payment-intent")]
    [Authorize]
    public async Task<IActionResult> CreatePaymentIntent(CreatePaymentIntentCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPost("webhook")]
    [AllowAnonymous]
    public async Task<IActionResult> Webhook()
    {
        var json = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
        var stripeEvent = Stripe.EventUtility.ConstructEvent(
            json,
            Request.Headers["Stripe-Signature"],
            "whsec_your_webhook_secret"
        );

        if (stripeEvent.Type == Stripe.EventTypes.PaymentIntentSucceeded)
        {
            var paymentIntent = stripeEvent.Data.Object as Stripe.PaymentIntent;
            if (paymentIntent != null)
            {
                await _mediator.Send(new StripeWebhookCommand(paymentIntent.Id, "succeeded"));
            }
        }

        return Ok();
    }

    [HttpPost("validate-coupon")]
    public async Task<IActionResult> ValidateCoupon(ECommerce.Application.Coupons.Queries.ValidateCouponQuery query)
    {
        var result = await _mediator.Send(query);
        return Ok(result);
    }
}
