using AutoMapper;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Categories.Queries;

public record GetCategoriesTreeQuery : IRequest<List<CategoryTreeDto>>;

public class GetCategoriesTreeQueryHandler : IRequestHandler<GetCategoriesTreeQuery, List<CategoryTreeDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public GetCategoriesTreeQueryHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<List<CategoryTreeDto>> Handle(GetCategoriesTreeQuery request, CancellationToken cancellationToken)
    {
        var categories = await _context.Categories
            .Include(c => c.Products)
            .OrderBy(c => c.Name)
            .ToListAsync(cancellationToken);

        var categoryDtos = _mapper.Map<List<CategoryTreeDto>>(categories);

        // Set product counts
        foreach (var dto in categoryDtos)
        {
            var entity = categories.First(c => c.Id == dto.Id);
            dto.ProductCount = entity.Products.Count;
        }

        // Build tree
        var lookup = categoryDtos.ToDictionary(c => c.Id);
        var roots = new List<CategoryTreeDto>();

        foreach (var dto in categoryDtos)
        {
            if (dto.ParentId.HasValue && lookup.TryGetValue(dto.ParentId.Value, out var parent))
            {
                parent.Children.Add(dto);
            }
            else
            {
                roots.Add(dto);
            }
        }

        return roots;
    }
}
