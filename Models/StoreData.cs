using System.ComponentModel.DataAnnotations;
namespace GameVault_WAF_Project.Models;

public class StoreUser
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = "Customer";
    public string Phone { get; set; } = "";
}
public class StoreOrder
{
    public string Id { get; set; } = "";
    public int UserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Order Received";
    public string CancellationStatus { get; set; } = "";
    public string CancellationReason { get; set; } = "";
    public string TrackingNumber { get; set; } = "";
    public string PaymentMethod { get; set; } = "Online Banking (Demo)";
    public ShippingAddress ShippingAddress { get; set; } = new();
    public List<StoreOrderItem> Items { get; set; } = new();
    public decimal Subtotal { get; set; }
    public decimal Shipping { get; set; }
    public decimal Total { get; set; }
}
public class StoreOrderItem
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Platform { get; set; } = "";
    public string ProductFormat { get; set; } = "";
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public string ImageUrl { get; set; } = "";
}
public class ShippingAddress
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [Required, StringLength(20)] public string Phone { get; set; } = "";
    [Required, EmailAddress, StringLength(150)] public string Email { get; set; } = "";
    [Required, StringLength(200)] public string Address { get; set; } = "";
    [Required, RegularExpression(@"^\d{5}$")] public string Postcode { get; set; } = "";
    [Required, StringLength(100)] public string City { get; set; } = "";
    [Required] public string State { get; set; } = "";
    public string Country { get; set; } = "Malaysia";
    [StringLength(300)] public string Notes { get; set; } = "";
}
public class CheckoutLine
{
    public int Id { get; set; }
    public int Quantity { get; set; }
}
public class CheckoutRequest
{
    public List<CheckoutLine> Items { get; set; } = new();
    public ShippingAddress ShippingAddress { get; set; } = new();
    public string PaymentMethod { get; set; } = "";
}
public class RegisterForm
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [Required, EmailAddress, StringLength(256)] public string Email { get; set; } = "";
    [Required, MinLength(8)] public string Password { get; set; } = "";
    [Compare(nameof(Password))] public string ConfirmPassword { get; set; } = "";
}
public class LoginForm
{
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required] public string Password { get; set; } = "";
    public string? ReturnUrl { get; set; }
}
public class ProductForm
{
    public int Id { get; set; }
    [Required, StringLength(150)] public string Title { get; set; } = "";
    [Required] public string Genre { get; set; } = "Action";
    [Required] public string Platform { get; set; } = "PS5";
    [Required, StringLength(2000)] public string Description { get; set; } = "";
    [Range(0.01, 100000)] public decimal Price { get; set; }
    [Range(0, 100000)] public int StockQuantity { get; set; }
    public string ProductFormat { get; set; } = "Physical Disc";
    [StringLength(300)] public string? ImageUrl { get; set; } = "";
}
