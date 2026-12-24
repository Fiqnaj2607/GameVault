using GameVault_WAF_Project.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
namespace GameVault_WAF_Project.Controllers;
[Authorize]  // visitors are sent to the login page
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]  // no cached copy after logout
public class LibraryController(StoreRepository store) : Controller
{
    public IActionResult Index()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        ViewBag.Genres = store.Categories();
        return View(store.Library(userId));
    }
}
