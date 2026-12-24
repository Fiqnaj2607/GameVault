using GameVault_WAF_Project.Services;
using Microsoft.AspNetCore.Mvc;
namespace GameVault_WAF_Project.Controllers;
public class HomeController(StoreRepository store) : Controller
{
    public IActionResult Index() => View(store.Products());
    public IActionResult Error() => View();
}
