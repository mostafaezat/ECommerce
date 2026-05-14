using ECommerce.Application.DTOs;

namespace ECommerce.Application.Common.Interfaces;

public interface IIdentityService
{
    Task<AuthResponse> RegisterAsync(string email, string password, string? fullName);
    Task<AuthResponse> LoginAsync(string email, string password);
}
