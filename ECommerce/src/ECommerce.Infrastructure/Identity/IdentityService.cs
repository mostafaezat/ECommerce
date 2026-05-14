using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using Microsoft.AspNetCore.Identity;

namespace ECommerce.Infrastructure.Identity;

public class IdentityService : IIdentityService
{
    private readonly UserManager<IdentityUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly IJwtService _jwtService;

    public IdentityService(
        UserManager<IdentityUser> userManager,
        RoleManager<IdentityRole> roleManager,
        IJwtService jwtService)
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _jwtService = jwtService;
    }

    public async Task<AuthResponse> RegisterAsync(string email, string password, string? fullName)
    {
        var existingUser = await _userManager.FindByEmailAsync(email);
        if (existingUser != null)
        {
            return new AuthResponse
            {
                Succeeded = false,
                Errors = new[] { "Email is already registered" }
            };
        }

        var user = new IdentityUser
        {
            UserName = email,
            Email = email
        };

        var result = await _userManager.CreateAsync(user, password);
        if (!result.Succeeded)
        {
            return new AuthResponse
            {
                Succeeded = false,
                Errors = result.Errors.Select(e => e.Description).ToArray()
            };
        }

        if (!await _roleManager.RoleExistsAsync("Customer"))
            await _roleManager.CreateAsync(new IdentityRole("Customer"));

        await _userManager.AddToRoleAsync(user, "Customer");

        var token = _jwtService.GenerateToken(user.Id, user.Email!, "Customer");

        return new AuthResponse
        {
            Succeeded = true,
            Token = token,
            UserId = user.Id,
            Email = user.Email!,
            Role = "Customer"
        };
    }

    public async Task<AuthResponse> LoginAsync(string email, string password)
    {
        var user = await _userManager.FindByEmailAsync(email);
        if (user == null || !await _userManager.CheckPasswordAsync(user, password))
        {
            return new AuthResponse
            {
                Succeeded = false,
                Errors = new[] { "Invalid email or password" }
            };
        }

        var roles = await _userManager.GetRolesAsync(user);
        var role = roles.FirstOrDefault() ?? "Customer";
        var token = _jwtService.GenerateToken(user.Id, user.Email!, role);

        return new AuthResponse
        {
            Succeeded = true,
            Token = token,
            UserId = user.Id,
            Email = user.Email!,
            Role = role
        };
    }
}
