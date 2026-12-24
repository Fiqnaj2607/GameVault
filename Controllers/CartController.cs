using GameVault_WAF_Project.Models;
using GameVault_WAF_Project.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
namespace GameVault_WAF_Project.Controllers;
public class CartController(StoreRepository store) : Controller
{
    public IActionResult Index() => View(store.Products());
    [Authorize(Roles = "Customer,Admin")]
    public IActionResult Checkout() => View(store.Products());
    [Authorize(Roles = "Customer,Admin")]
    [HttpPost]
    public IActionResult PlaceOrder([FromBody] CheckoutRequest request)
    {
        if (request == null) return BadRequest(new { error = "Invalid order." });
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (!store.PlaceOrder(userId, request, out var order, out var error)) return BadRequest(new { error });
        return Ok(new { id = order!.Id, total = order.Total });
    }
}
