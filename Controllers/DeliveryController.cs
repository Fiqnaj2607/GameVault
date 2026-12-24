using GameVault_WAF_Project.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
namespace GameVault_WAF_Project.Controllers;
[Authorize]
public class DeliveryController(StoreRepository store) : Controller
{
    public IActionResult Index() => View(store.OrdersFor(int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!)));
    [HttpPost]
    public IActionResult CancelRequest(string id, string reason)
    {
        if (string.IsNullOrWhiteSpace(reason) || reason.Length > 300) { TempData["Error"] = "Please provide a cancellation reason (up to 300 characters)."; return RedirectToAction(nameof(Index)); }
        bool success = store.RequestCancellation(int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!), id, reason);
        TempData[success ? "Success" : "Error"] = success ? "Cancellation request submitted for admin review." : "This order is not eligible for cancellation.";
        return RedirectToAction(nameof(Index));
    }
}
