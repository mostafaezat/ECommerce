namespace ECommerce.Application.Common.Interfaces;

public interface IFileUploadService
{
    Task<string> UploadAsync(Stream fileStream, string fileName, string folder = "products");
    Task DeleteAsync(string fileUrl);
}
