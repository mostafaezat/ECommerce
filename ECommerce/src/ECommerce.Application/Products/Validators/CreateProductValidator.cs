using ECommerce.Application.Products.Commands;
using FluentValidation;

namespace ECommerce.Application.Products.Validators;

public class CreateProductValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductValidator()
    {
        RuleFor(v => v.Name)
            .NotEmpty().WithMessage("Product name is required")
            .MaximumLength(200).WithMessage("Product name must not exceed 200 characters");

        RuleFor(v => v.Price)
            .GreaterThan(0).WithMessage("Price must be greater than 0");

        RuleFor(v => v.StockQuantity)
            .GreaterThanOrEqualTo(0).WithMessage("Stock quantity cannot be negative");

        RuleFor(v => v.CategoryId)
            .GreaterThan(0).WithMessage("Category is required");
    }
}

public class UpdateProductValidator : AbstractValidator<UpdateProductCommand>
{
    public UpdateProductValidator()
    {
        RuleFor(v => v.Id)
            .GreaterThan(0).WithMessage("Product ID is required");

        RuleFor(v => v.Name)
            .NotEmpty().WithMessage("Product name is required")
            .MaximumLength(200).WithMessage("Product name must not exceed 200 characters");

        RuleFor(v => v.Price)
            .GreaterThan(0).WithMessage("Price must be greater than 0");

        RuleFor(v => v.StockQuantity)
            .GreaterThanOrEqualTo(0).WithMessage("Stock quantity cannot be negative");

        RuleFor(v => v.CategoryId)
            .GreaterThan(0).WithMessage("Category is required");
    }
}
