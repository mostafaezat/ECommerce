namespace ECommerce.Application.Common.Interfaces;

public interface IPaymentService
{
    Task<string> CreatePaymentIntentAsync(int orderId, decimal amount, string currency = "usd");
    Task<bool> HandleWebhookAsync(string paymentIntentId, string status);
}
