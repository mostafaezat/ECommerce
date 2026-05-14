using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Stripe;

namespace ECommerce.Infrastructure.Services;

public class PaymentService : IPaymentService
{
    private readonly IApplicationDbContext _context;

    public PaymentService(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<string> CreatePaymentIntentAsync(int orderId, decimal amount, string currency = "usd")
    {
        var order = await _context.Orders
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == orderId);

        if (order == null)
            throw new KeyNotFoundException("Order not found");

        var totalAmount = order.TotalAmount - (order.DiscountAmount ?? 0);
        var amountInCents = (long)(totalAmount * 100);

        var options = new PaymentIntentCreateOptions
        {
            Amount = amountInCents,
            Currency = currency,
            Description = $"Order #{order.Id}",
            Metadata = new Dictionary<string, string>
            {
                { "order_id", order.Id.ToString() }
            }
        };

        var service = new PaymentIntentService();
        var paymentIntent = await service.CreateAsync(options);

        var payment = new Payment
        {
            OrderId = order.Id,
            StripeSessionId = paymentIntent.Id,
            StripePaymentIntentId = paymentIntent.Id,
            Amount = totalAmount,
            Currency = currency,
            Status = PaymentStatus.Pending
        };

        _context.Payments.Add(payment);
        await _context.SaveChangesAsync();

        return paymentIntent.ClientSecret;
    }

    public async Task<bool> HandleWebhookAsync(string paymentIntentId, string status)
    {
        var payment = await _context.Payments
            .Include(p => p.Order)
            .FirstOrDefaultAsync(p => p.StripePaymentIntentId == paymentIntentId);

        if (payment == null)
            return false;

        payment.Status = status switch
        {
            "succeeded" => PaymentStatus.Paid,
            "failed" => PaymentStatus.Failed,
            "refunded" => PaymentStatus.Refunded,
            _ => payment.Status
        };

        if (payment.Status == PaymentStatus.Paid && payment.Order.Status == OrderStatus.Pending)
        {
            payment.Order.Status = OrderStatus.Processing;
        }

        await _context.SaveChangesAsync();
        return true;
    }
}
