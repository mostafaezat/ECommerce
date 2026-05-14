namespace ECommerce.Application.Common.Interfaces;

public interface ICurrentUserService
{
    string? UserId { get; }
    string? UserRole { get; }
    string? Email { get; }
}
