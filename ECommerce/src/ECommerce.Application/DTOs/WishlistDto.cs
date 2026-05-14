namespace ECommerce.Application.DTOs;

public class WishlistDto
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public List<WishlistItemDto> Items { get; set; } = new();
}

public class WishlistItemDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
}
