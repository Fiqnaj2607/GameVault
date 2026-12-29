using GameVault_WAF_Project.Models;
using GameVault_WAF_Project.Services;
using Microsoft.AspNetCore.Mvc;
namespace GameVault_WAF_Project.Controllers;
public class GamesController(StoreRepository store) : Controller
{
    public IActionResult Index(string? console, string? genre, string? search)
    {
        var games = store.Products().Where(g => g.Platform is "PS4" or "PS5");
        if (!string.IsNullOrWhiteSpace(console) && console != "All") games = games.Where(g => g.Platform.Equals(console, StringComparison.OrdinalIgnoreCase));
        if (!string.IsNullOrWhiteSpace(genre) && genre != "All") games = games.Where(g => g.Genre.Equals(genre, StringComparison.OrdinalIgnoreCase));
        if (!string.IsNullOrWhiteSpace(search)) games = GameSearch.Find(games, search);
        ViewBag.Genres = store.Categories(); ViewBag.SelectedConsole = console ?? "All"; ViewBag.SelectedGenre = genre ?? "All"; ViewBag.Search = search ?? "";
        return View(games.ToList());
    }
    // Called by header-search.js while someone types. Returns only the drop-down list, not a whole page.
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public IActionResult Suggest(string? search)
    {
        var games = GameSearch.Find(store.Products(), search);
        ViewBag.Typed = search ?? ""; ViewBag.Total = games.Count;
        return PartialView("_SearchResults", games.Take(6).ToList());
    }
    public IActionResult Details(int id)
    {
        var game = store.Product(id); if (game == null) return NotFound();
        ViewBag.Recommended = store.Products().Where(g => g.Id != id && g.Genre == game.Genre).Take(5).ToList();
        return View(game);
    }
}
