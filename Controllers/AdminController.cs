using GameVault_WAF_Project.Models;
using GameVault_WAF_Project.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace GameVault_WAF_Project.Controllers;
[Authorize(Roles = "Admin")]
public class AdminController(StoreRepository store) : Controller
{
    public IActionResult Index()
    {
        var products = store.Products(); var orders = store.AllOrders();
        ViewBag.Products = products.Count;
        ViewBag.LowStock = products.Count(x => x.StockQuantity <= 5);
        ViewBag.Pending = orders.Count(x => x.Status != "Delivered" && x.Status != "Cancelled");
        ViewBag.Sales = orders.Where(o => o.Status != "Cancelled").Sum(o => o.Total);
        return View(orders.Take(8).ToList());
    }
    public IActionResult Products(string? search)
    {
        var items = store.Products();
        if (!string.IsNullOrWhiteSpace(search)) items = items.Where(g => g.Title.Contains(search, StringComparison.OrdinalIgnoreCase)).ToList();
        ViewBag.Search = search ?? ""; return View(items);
    }
    [HttpGet] public IActionResult Edit(int? id)
    {
        var game = id.HasValue ? store.Product(id.Value) : null;
        if (id.HasValue && game == null) return NotFound();
        ViewBag.Genres = store.Categories();
        return View(game == null ? new ProductForm() : new ProductForm { Id = game.Id, Title = game.Title, Genre = game.Genre, Platform = game.Platform, Description = game.Description, Price = game.Price, StockQuantity = game.StockQuantity, ProductFormat = game.ProductFormat, ImageUrl = game.ImageUrl });
    }
    [HttpPost] public IActionResult Edit(ProductForm model)
    {
        ViewBag.Genres = store.Categories();
        if (!ModelState.IsValid) return View(model);
        if (!store.SaveProduct(model, out var error)) { ModelState.AddModelError("", error); return View(model); }
        TempData["Success"] = "Product saved successfully."; return RedirectToAction(nameof(Products));
    }
    [HttpPost] public IActionResult Delete(int id)
    {
        TempData[store.DeleteProduct(id) ? "Success" : "Error"] = "Product update processed.";
        return RedirectToAction(nameof(Products));
    }
    public IActionResult Orders(string? status)
    {
        var items = store.AllOrders();
        if (!string.IsNullOrWhiteSpace(status)) items = items.Where(o => o.Status == status).ToList();
        ViewBag.Status = status ?? ""; return View(items);
    }
    [HttpGet] public IActionResult Order(string id)
    {
        var order = store.AllOrders().FirstOrDefault(o => o.Id == id);
        if (order == null) return NotFound();
        ViewBag.Customer = store.UserById(order.UserId); return View(order);
    }
    [HttpPost] public IActionResult Order(string id, string status, string decision = "", string tracking = "")
    {
        bool ok = store.UpdateOrder(id, status, decision, tracking);
        TempData[ok ? "Success" : "Error"] = ok ? "Order updated successfully." : "Unable to change order status. Check the cancellation and status rules.";
        return RedirectToAction(nameof(Order), new { id });
    }
    public IActionResult Customers() => View(store.Customers());
}
