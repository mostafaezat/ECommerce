using ECommerce.Application.Common.Interfaces;
using MediatR;

namespace ECommerce.Application.Payments.Commands;

public record CreatePaymentIntentCommand(int OrderId) : IRequest<string>;

public class CreatePaymentIntentCommandHandler : IRequestHandler<CreatePaymentIntentCommand, string>
{
    private readonly IPaymentService _paymentService;

    public CreatePaymentIntentCommandHandler(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    public async Task<string> Handle(CreatePaymentIntentCommand request, CancellationToken cancellationToken)
    {
        return await _paymentService.CreatePaymentIntentAsync(request.OrderId, 0);
    }
}
