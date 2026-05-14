using ECommerce.Application.Common.Interfaces;
using MediatR;

namespace ECommerce.Application.Payments.Commands;

public record StripeWebhookCommand(string PaymentIntentId, string Status) : IRequest<bool>;

public class StripeWebhookCommandHandler : IRequestHandler<StripeWebhookCommand, bool>
{
    private readonly IPaymentService _paymentService;

    public StripeWebhookCommandHandler(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    public async Task<bool> Handle(StripeWebhookCommand request, CancellationToken cancellationToken)
    {
        return await _paymentService.HandleWebhookAsync(request.PaymentIntentId, request.Status);
    }
}
